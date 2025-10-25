import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { insertUserSchema, InsertUser } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { z } from "zod";

interface CreateUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Extended schema to include optional fields
const baseUserSchema = z.object({
  username: z.string().min(3).max(50),
  password: z.string().min(6),
  role: z.enum(["owner", "admin", "supermaster", "bettor"]),
  parentId: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
  downlineShare: z.number().min(0).max(100).default(0),
  phone: z.string().optional(),
  reference: z.string().optional(),
  notes: z.string().optional(),
});

const createUserFormSchema = baseUserSchema.refine(
  (data) => {
    // Admin and SuperMaster must have 1-100% share
    if (data.role === "admin" || data.role === "supermaster") {
      return data.downlineShare >= 1 && data.downlineShare <= 100;
    }
    // Bettor and Owner can have 0 (they don't distribute share)
    return true;
  },
  {
    message: "Admin and SuperMaster must have a downline share between 1-100%",
    path: ["downlineShare"],
  }
);

type CreateUserFormData = z.infer<typeof createUserFormSchema>;

export function CreateUserDialog({ open, onOpenChange }: CreateUserDialogProps) {
  const { toast } = useToast();
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

  // Determine available roles based on current user's role
  // Flexible hierarchy: any role can create any downline role
  const roleHierarchy: Record<string, Array<{value: string, label: string}>> = {
    owner: [
      { value: "admin", label: "Admin" },
      { value: "supermaster", label: "SuperMaster" },
      { value: "bettor", label: "Bettor" }
    ],
    admin: [
      { value: "supermaster", label: "SuperMaster" },
      { value: "bettor", label: "Bettor" }
    ],
    // Backward compatibility: treat legacy "master" as "admin"
    master: [
      { value: "supermaster", label: "SuperMaster" },
      { value: "bettor", label: "Bettor" }
    ],
    supermaster: [
      { value: "bettor", label: "Bettor" }
    ],
    bettor: [],
  };
  const availableRoles = roleHierarchy[currentUser.role] || [];
  const defaultRole = availableRoles.length > 0 ? availableRoles[0].value : "bettor";

  const form = useForm<CreateUserFormData>({
    resolver: zodResolver(createUserFormSchema),
    defaultValues: {
      username: "",
      password: "",
      role: defaultRole as any,
      parentId: currentUser.id,
      isActive: true,
      downlineShare: 0,
      phone: "",
      reference: "",
      notes: "",
    },
  });

  // Watch the role field to conditionally show downline share
  const selectedRole = form.watch("role");

  const createMutation = useMutation({
    mutationFn: async (data: CreateUserFormData) => {
      return await apiRequest("POST", "/api/users", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        title: "Success",
        description: "User created successfully",
      });
      form.reset();
      onOpenChange(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create user",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CreateUserFormData) => {
    createMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New User under {currentUser.username}</DialogTitle>
          <DialogDescription>
            Add a new user to your downline hierarchy
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter username"
                      {...field}
                      data-testid="input-create-username"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="Enter password"
                      {...field}
                      data-testid="input-create-password"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>Type</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex flex-col space-y-1"
                      data-testid="radiogroup-role"
                    >
                      {availableRoles.map((role) => (
                        <div key={role.value} className="flex items-center space-x-2">
                          <RadioGroupItem 
                            value={role.value} 
                            id={`role-${role.value}`}
                            data-testid={`radio-role-${role.value}`}
                          />
                          <Label 
                            htmlFor={`role-${role.value}`}
                            className="font-normal cursor-pointer"
                          >
                            {role.label}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Show Downline Share field only for Admin and SuperMaster roles */}
            {(selectedRole === "admin" || selectedRole === "supermaster") && (
              <FormField
                control={form.control}
                name="downlineShare"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Downline Share</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        max="100"
                        placeholder="Enter share percentage"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        data-testid="input-downline-share"
                      />
                    </FormControl>
                    <p className="text-sm text-muted-foreground">
                      Share percentage for this downline member (1-100%)
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      data-testid="checkbox-is-active"
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel className="cursor-pointer">
                      IsActive
                    </FormLabel>
                  </div>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter phone number"
                      {...field}
                      data-testid="input-create-phone"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="reference"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reference</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter reference"
                      {...field}
                      data-testid="input-create-reference"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter notes"
                      className="resize-none"
                      rows={3}
                      {...field}
                      data-testid="textarea-create-notes"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel-create"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending}
                data-testid="button-submit-create"
              >
                {createMutation.isPending ? "Creating..." : "Submit"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
