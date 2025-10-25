import type { Express, Request, Response } from "express";
import { createServer, Server as HTTPServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { insertUserSchema, insertBetSchema } from "@shared/schema";

const JWT_SECRET = process.env.SESSION_SECRET || "betpro-secret-key-2024";

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        username: string;
        role: string;
      };
    }
  }
}

// JWT middleware
function authenticateToken(req: Request, res: Response, next: any) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Authentication required" });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      return res.status(403).json({ error: "Invalid token" });
    }
    req.user = user;
    next();
  });
}

export function registerRoutes(app: Express): HTTPServer {
  // ==================== AUTH ROUTES ====================
  
  // Login
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { username, password } = req.body;

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: "24h" }
      );

      const wallet = await storage.getWallet(user.id);

      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          role: user.role,
          isActive: user.isActive,
        },
        wallet,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get current user
  app.get("/api/auth/me", authenticateToken, async (req: Request, res: Response) => {
    try {
      const currentUser = req.user as any;
      const user = await storage.getUserByUsername(currentUser.username);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json({
        id: user.id,
        username: user.username,
        role: user.role,
        isActive: user.isActive,
        parentId: user.parentId,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Logout
  app.post("/api/auth/logout", (req: Request, res: Response) => {
    res.json({ message: "Logged out successfully" });
  });

  // Change password
  app.post("/api/auth/change-password", authenticateToken, async (req: Request, res: Response) => {
    try {
      const currentUser = req.user as any;
      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({ error: "Current password and new password are required" });
      }

      const user = await storage.getUserByUsername(currentUser.username);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Verify current password
      const isValid = await bcrypt.compare(currentPassword, user.password);
      if (!isValid) {
        return res.status(401).json({ error: "Current password is incorrect" });
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update password
      await storage.updateUserPassword(user.id, hashedPassword);

      res.json({ message: "Password updated successfully" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ==================== USER ROUTES ====================
  
  // Get all users (with wallets)
  app.get("/api/users", authenticateToken, async (req: Request, res: Response) => {
    try {
      const currentUser = req.user as any;
      const users = await storage.getUsersWithWallets(currentUser.id);
      res.json(users);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get a specific user by ID
  app.get("/api/users/:id", authenticateToken, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = await storage.getUser(id);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json({
        id: user.id,
        username: user.username,
        role: user.role,
        isActive: user.isActive,
        parentId: user.parentId,
        downlineShare: user.downlineShare,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Create user
  app.post("/api/users", authenticateToken, async (req: Request, res: Response) => {
    try {
      const currentUser = req.user as any;
      const validatedData = insertUserSchema.parse(req.body);

      // Hash password
      const hashedPassword = await bcrypt.hash(validatedData.password, 10);

      // Create user
      const user = await storage.createUser({
        ...validatedData,
        password: hashedPassword,
        parentId: currentUser.id,
      });

      // Create wallet for the user
      await storage.createWallet({
        userId: user.id,
        creditLimit: "0",
        creditIssued: "0",
        creditAvailable: "0",
        cashBalance: "0",
        cashMaxWithdraw: "0",
        exposure: "0",
      });

      res.status(201).json(user);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Get downline users for a specific user
  app.get("/api/users/downline/:userId", authenticateToken, async (req: Request, res: Response) => {
    try {
      const currentUser = req.user as any;
      const { userId } = req.params;

      // Authorization check: verify the requested user is within the current user's hierarchy
      const requestedUser = await storage.getUser(userId);
      if (!requestedUser) {
        return res.status(404).json({ error: "User not found" });
      }

      // Check if current user is authorized to view this downline
      // User can view their own downline or downlines of users below them
      const isAuthorized = await isUserAuthorizedToView(currentUser.id, userId);
      
      if (!isAuthorized) {
        return res.status(403).json({ error: "Not authorized to view this user's downline" });
      }

      const downlineUsers = await storage.getUsersWithWallets(userId);
      res.json(downlineUsers);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Helper function to check if currentUserId can view targetUserId's hierarchy
  async function isUserAuthorizedToView(currentUserId: string, targetUserId: string): Promise<boolean> {
    // User can always view their own downline
    if (currentUserId === targetUserId) {
      return true;
    }

    // Check if targetUser is a descendant of currentUser
    let checkUser = await storage.getUser(targetUserId);
    
    // Traverse up the hierarchy to see if we reach currentUserId
    while (checkUser && checkUser.parentId) {
      if (checkUser.parentId === currentUserId) {
        return true; // targetUser is a direct or indirect child of currentUser
      }
      checkUser = await storage.getUser(checkUser.parentId);
    }

    return false; // Not in the same hierarchy or not authorized
  }

  // Toggle user status
  app.patch("/api/users/:id/status", authenticateToken, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { isActive } = req.body;

      await storage.updateUserStatus(id, isActive);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ==================== WALLET ROUTES ====================
  
  // Get current user's wallet
  app.get("/api/wallet", authenticateToken, async (req: Request, res: Response) => {
    try {
      const currentUser = req.user as any;
      const wallet = await storage.getWallet(currentUser.id);
      res.json(wallet || null);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Deposit
  app.post("/api/wallet/deposit", authenticateToken, async (req: Request, res: Response) => {
    try {
      const { userId, amount, walletType } = req.body;

      if (!userId || !amount || !walletType) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const transaction = await storage.deposit(userId, amount.toString(), walletType);
      
      // Broadcast wallet update via WebSocket
      broadcastWalletUpdate(userId);

      res.json(transaction);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Withdraw
  app.post("/api/wallet/withdraw", authenticateToken, async (req: Request, res: Response) => {
    try {
      const { userId, amount, walletType } = req.body;

      if (!userId || !amount || !walletType) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const transaction = await storage.withdraw(userId, amount.toString(), walletType);
      
      // Broadcast wallet update via WebSocket
      broadcastWalletUpdate(userId);

      res.json(transaction);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ==================== TRANSACTION ROUTES ====================
  
  // Get transactions
  app.get("/api/transactions", authenticateToken, async (req: Request, res: Response) => {
    try {
      const currentUser = req.user as any;
      const { startDate, endDate } = req.query;

      const start = startDate ? new Date(startDate as string) : undefined;
      const end = endDate ? new Date(endDate as string) : undefined;

      const transactions = await storage.getTransactions(currentUser.id, start, end);
      res.json(transactions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ==================== MARKET ROUTES ====================
  
  // Get markets by sport
  app.get("/api/markets", authenticateToken, async (req: Request, res: Response) => {
    try {
      const { sport } = req.query;
      
      // Get events for the sport
      const events = await storage.getEvents(sport as string, true);
      
      // Get markets for each event with mock odds data
      const marketsWithOdds = [];
      for (const event of events) {
        const markets = await storage.getMarkets(event.id, true);
        
        for (const market of markets) {
          marketsWithOdds.push({
            ...market,
            runners: [
              {
                name: "Team A",
                backOdds: [
                  { price: 1.95, size: 1000 },
                  { price: 1.94, size: 500 },
                  { price: 1.93, size: 250 },
                ],
                layOdds: [
                  { price: 1.96, size: 1000 },
                  { price: 1.97, size: 500 },
                  { price: 1.98, size: 250 },
                ],
              },
              {
                name: "Team B",
                backOdds: [
                  { price: 2.10, size: 1000 },
                  { price: 2.09, size: 500 },
                  { price: 2.08, size: 250 },
                ],
                layOdds: [
                  { price: 2.11, size: 1000 },
                  { price: 2.12, size: 500 },
                  { price: 2.13, size: 250 },
                ],
              },
            ],
          });
        }
      }
      
      res.json(marketsWithOdds);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ==================== BET ROUTES ====================
  
  // Place bet
  app.post("/api/bets", authenticateToken, async (req: Request, res: Response) => {
    try {
      const currentUser = req.user as any;
      const { gmid, marketId, selectionName, betType, odds, stake } = req.body;
      
      console.log('[Bet API] Received bet request:', { gmid, marketId, selectionName, betType, odds, stake });
      
      // Validate required fields manually
      if (!selectionName || !betType || !odds || !stake) {
        return res.status(400).json({ error: "Missing required fields: selectionName, betType, odds, stake" });
      }

      const oddsNum = typeof odds === 'string' ? parseFloat(odds) : odds;
      const stakeNum = typeof stake === 'string' ? parseFloat(stake) : stake;

      // Calculate liability and potential win
      let liability: number;
      let potentialWin: number;

      if (betType === "back") {
        liability = stakeNum;
        potentialWin = stakeNum * (oddsNum - 1);
      } else {
        liability = stakeNum * (oddsNum - 1);
        potentialWin = stakeNum;
      }

      const bet = await storage.createBet({
        userId: currentUser.id,
        eventId: `cricket-${gmid || 'unknown'}`,
        marketId: marketId || `market-${gmid || 'unknown'}`,
        selectionName,
        betType,
        odds: oddsNum.toFixed(2),
        stake: stakeNum.toFixed(2),
        liability: liability.toFixed(2),
        potentialWin: potentialWin.toFixed(2),
        status: "pending",
      });

      console.log('[Bet API] Bet created successfully:', bet.id);

      // Update exposure in wallet
      const wallet = await storage.getWallet(currentUser.id);
      if (wallet) {
        const currentExposure = parseFloat(wallet.exposure);
        await storage.updateWallet(currentUser.id, {
          exposure: (currentExposure + liability).toFixed(2),
        });
      }

      // Broadcast wallet update
      broadcastWalletUpdate(currentUser.id);

      res.status(201).json({ success: true, bet });
    } catch (error: any) {
      console.error('[Bet API] Error placing bet:', error);
      res.status(400).json({ error: error.message });
    }
  });

  // Get bets
  app.get("/api/bets", authenticateToken, async (req: Request, res: Response) => {
    try {
      const currentUser = req.user as any;
      const bets = await storage.getBets(currentUser.id);
      res.json(bets);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get user's bets (alternative endpoint)
  app.get("/api/bets/my", authenticateToken, async (req: Request, res: Response) => {
    try {
      const currentUser = req.user as any;
      const bets = await storage.getUserBets(currentUser.id);
      res.json(bets);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ==================== STATS ROUTES ====================
  
  // Dashboard stats
  app.get("/api/stats/dashboard", authenticateToken, async (req: Request, res: Response) => {
    try {
      const currentUser = req.user as any;
      
      // Get all users under current user
      const users = await storage.getUsersWithWallets(currentUser.id);
      
      // Calculate stats
      const stats = {
        totalUsers: users.length,
        activeBets: 0,
        totalExposure: users.reduce((sum, u) => sum + parseFloat(u.wallet?.exposure || "0"), 0).toFixed(2),
        todayPL: "0",
      };

      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get positions
  app.get("/api/positions", authenticateToken, async (req: Request, res: Response) => {
    try {
      const currentUser = req.user as any;
      const bets = await storage.getBets(currentUser.id);
      
      const openBets = bets.filter((b) => b.status === "pending" || b.status === "matched");
      res.json(openBets);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ==================== CRICKET GAMES API ====================
  
  // Get cricket games from external API
  app.get("/api/cricket/games", authenticateToken, async (req: Request, res: Response) => {
    try {
      const apiUrl = "http://15.204.230.60/hitpro/treedata?key=ccc121";
      const response = await fetch(apiUrl);
      
      if (!response.ok) {
        throw new Error(`API responded with status: ${response.status}`);
      }
      
      const data = await response.json();
      res.json(data);
    } catch (error: any) {
      console.error("Error fetching cricket games:", error);
      res.status(500).json({ error: "Failed to fetch cricket games", details: error.message });
    }
  });

  // Get cricket game details by gmid
  app.get("/api/cricket/game/:gmid", authenticateToken, async (req: Request, res: Response) => {
    try {
      const { gmid } = req.params;
      console.log(`[Cricket API] Fetching game details for gmid: ${gmid}`);
      
      // Fetch match details (markets and odds)
      const detailsUrl = `http://15.204.230.60/hitpro/gameprivate?etid=4&gmid=${gmid}&key=ccc121`;
      const detailsResponse = await fetch(detailsUrl);
      
      if (!detailsResponse.ok) {
        throw new Error(`Details API responded with status: ${detailsResponse.status}`);
      }
      
      const detailsData = await detailsResponse.json();
      
      // Fetch match info (name, tournament, status) from treedata
      const treeUrl = "http://15.204.230.60/hitpro/treedata?key=ccc121";
      const treeResponse = await fetch(treeUrl);
      
      let matchInfo = null;
      if (treeResponse.ok) {
        const treeData = await treeResponse.json();
        const cricket = treeData.data.t1.find((s: any) => s.etid === 4);
        console.log(`[Cricket API] Found cricket sport:`, !!cricket);
        
        // Find the match in all tournaments
        if (cricket && cricket.children) {
          console.log(`[Cricket API] Searching in ${cricket.children.length} tournaments`);
          for (const tournament of cricket.children) {
            if (tournament.children) {
              const match = tournament.children.find((m: any) => m.gmid === parseInt(gmid));
              if (match) {
                matchInfo = {
                  name: match.name,
                  tournament: tournament.name,
                  iscc: match.iscc, // 0=upcoming, 1=in play, 2=live
                  gmid: match.gmid
                };
                console.log(`[Cricket API] Found match:`, matchInfo);
                break;
              }
            }
          }
        }
      }
      
      if (!matchInfo) {
        console.log(`[Cricket API] Match ${gmid} not found in treedata`);
      }
      
      // Combine match info with market details
      res.json({
        ...detailsData,
        matchInfo
      });
    } catch (error: any) {
      console.error("Error fetching cricket game details:", error);
      res.status(500).json({ error: "Failed to fetch cricket game details", details: error.message });
    }
  });

  // ==================== WEBSOCKET SETUP ====================
  
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  const clients = new Map<string, WebSocket>();

  wss.on("connection", (ws: WebSocket, req) => {
    console.log("WebSocket client connected");

    ws.on("message", (message: string) => {
      try {
        const data = JSON.parse(message.toString());
        
        if (data.type === "auth" && data.userId) {
          clients.set(data.userId, ws);
          console.log(`Client authenticated: ${data.userId}`);
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    });

    ws.on("close", () => {
      // Remove client from map
      for (const [userId, client] of Array.from(clients.entries())) {
        if (client === ws) {
          clients.delete(userId);
          console.log(`Client disconnected: ${userId}`);
          break;
        }
      }
    });

    // Send initial connection message
    ws.send(JSON.stringify({ type: "connected", timestamp: Date.now() }));
  });

  // Helper function to broadcast wallet updates
  function broadcastWalletUpdate(userId: string) {
    const client = clients.get(userId);
    if (client && client.readyState === WebSocket.OPEN) {
      storage.getWallet(userId).then((wallet) => {
        client.send(
          JSON.stringify({
            type: "wallet_update",
            wallet,
            timestamp: Date.now(),
          })
        );
      });
    }
  }

  // Broadcast odds updates periodically (mock implementation)
  setInterval(() => {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(
          JSON.stringify({
            type: "odds_update",
            data: {
              marketId: "mock-market-1",
              timestamp: Date.now(),
            },
          })
        );
      }
    });
  }, 5000);

  return httpServer;
}
