import { useState } from "react";
import { 
  Card, 
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { 
  MoreVertical, 
  Edit, 
  Trash2, 
  Calendar,
  Clock,
  BarChart3,
  Award
} from "lucide-react";
import { TradingGoal } from "@shared/schema";
import { useTradingGoals } from "@/hooks/use-trading-goals";
import { formatCurrency, formatPercentage } from "@/lib/utils";
import { format } from "date-fns";
import GoalForm from "./goal-form";

interface GoalCardProps {
  goal: TradingGoal;
  onEdit?: (goal: TradingGoal) => void;
  onDelete?: (id: number) => void;
}

export default function GoalCard({ goal, onEdit, onDelete }: GoalCardProps) {
  const { deleteGoal } = useTradingGoals();
  const { toast } = useToast();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await deleteGoal(goal.id);
      toast({
        title: "Meta Eliminada",
        description: "La meta de trading ha sido eliminada con éxito."
      });
      if (onDelete) {
        onDelete(goal.id);
      }
    } catch (error) {
      console.error("Error deleting goal:", error);
      toast({
        title: "Error",
        description: "Hubo un problema al eliminar la meta. Por favor, inténtelo de nuevo.",
        variant: "destructive"
      });
    } finally {
      setDeleting(false);
      setIsDeleteDialogOpen(false);
    }
  };

  const handleEditComplete = () => {
    setIsEditDialogOpen(false);
    if (onEdit) {
      onEdit(goal);
    }
  };

  // Calculate progress percentage
  const progress = Math.min(
    Math.round((Number(goal.currentValue) / Number(goal.targetValue)) * 100),
    100
  );

  // Format goal target and current values based on goal type
  const formatGoalValue = (value: string | number, goalType: string) => {
    const numValue = Number(value);
    switch (goalType) {
      case "profit":
        return formatCurrency(numValue);
      case "profit_percentage":
      case "win_rate":
        return formatPercentage(numValue);
      case "trade_count":
        return numValue.toString();
      default:
        return value.toString();
    }
  };

  // Get status badge
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <Badge variant="outline" className="text-blue-500 border-blue-500">
            Activa
          </Badge>
        );
      case "achieved":
        return (
          <Badge variant="outline" className="text-green-500 border-green-500">
            Lograda
          </Badge>
        );
      case "missed":
        return (
          <Badge variant="outline" className="text-red-500 border-red-500">
            No Lograda
          </Badge>
        );
      case "cancelled":
        return (
          <Badge variant="outline" className="text-gray-500 border-gray-500">
            Cancelada
          </Badge>
        );
      default:
        return null;
    }
  };

  // Get goal type badge with icon
  const getGoalTypeBadge = (goalType: string) => {
    switch (goalType) {
      case "profit":
        return (
          <Badge variant="secondary" className="flex items-center gap-1">
            <BarChart3 className="h-3 w-3" />
            Beneficio
          </Badge>
        );
      case "profit_percentage":
        return (
          <Badge variant="secondary" className="flex items-center gap-1">
            <BarChart3 className="h-3 w-3" />
            % Crecimiento
          </Badge>
        );
      case "win_rate":
        return (
          <Badge variant="secondary" className="flex items-center gap-1">
            <Award className="h-3 w-3" />
            Tasa de Victorias
          </Badge>
        );
      case "trade_count":
        return (
          <Badge variant="secondary" className="flex items-center gap-1">
            <BarChart3 className="h-3 w-3" />
            Operaciones
          </Badge>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <Card className="h-full">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-xl font-bold">{goal.title}</CardTitle>
              <CardDescription className="mt-1">
                {goal.description || "No se proporcionó descripción"}
              </CardDescription>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setIsEditDialogOpen(true)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Editar
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => setIsDeleteDialogOpen(true)}
                  className="text-red-500 focus:text-red-500"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Eliminar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {getStatusBadge(goal.status)}
            {getGoalTypeBadge(goal.goalType)}
          </div>
        </CardHeader>
        <CardContent className="pb-2">
          <div className="mb-3">
            <div className="flex justify-between mb-1">
              <div className="font-medium">Progreso</div>
              <div>
                {formatGoalValue(goal.currentValue, goal.goalType)} / 
                {formatGoalValue(goal.targetValue, goal.goalType)}
              </div>
            </div>
            <Progress value={progress} className="h-2" />
            <div className="text-xs text-right mt-1 text-muted-foreground">
              {progress}% Completado
            </div>
          </div>
          <div className="text-sm grid grid-cols-2 gap-x-4 gap-y-2 mt-4">
            <div className="flex items-center">
              <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
              <span>{format(new Date(goal.startDate), "MMM d, yyyy")}</span>
            </div>
            <div className="flex items-center">
              <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
              <span>{format(new Date(goal.endDate), "MMM d, yyyy")}</span>
            </div>
            {goal.timeframeType && (
              <div className="flex items-center">
                <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                <span className="capitalize">{goal.timeframeType}</span>
              </div>
            )}
            {goal.completedDate && (
              <div className="flex items-center">
                <Award className="h-4 w-4 mr-2 text-muted-foreground" />
                <span>{format(new Date(goal.completedDate), "MMM d, yyyy")}</span>
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter className="pt-2">
          {goal.status === "active" && progress < 100 && (
            <Button variant="outline" className="w-full" 
              onClick={() => setIsEditDialogOpen(true)}>
              Actualizar Progreso
            </Button>
          )}
          {goal.status === "achieved" && (
            <div className="w-full text-center text-sm text-green-500 font-medium">
              Meta lograda el {goal.completedDate ? 
                format(new Date(goal.completedDate), "MMMM d, yyyy") : 
                "N/A"}
            </div>
          )}
        </CardFooter>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <GoalForm
            isEditing={true}
            existingGoal={goal}
            defaultValues={{
              title: goal.title,
              description: goal.description || "",
              targetValue: Number(goal.targetValue),
              goalType: goal.goalType,
              timeframeType: goal.timeframeType,
              startDate: new Date(goal.startDate),
              endDate: new Date(goal.endDate),
              reminderFrequency: goal.reminderFrequency || "never",
              isPublic: goal.isPublic
            }}
            onComplete={handleEditComplete}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Está seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará permanentemente esta meta de trading. Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-500 hover:bg-red-600"
            >
              {deleting ? "Eliminando..." : "Eliminar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}