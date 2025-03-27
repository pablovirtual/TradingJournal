import { useState } from "react";
import { TradingGoal } from "@shared/schema";
import GoalCard from "./goal-card";
import { useTradingGoals } from "@/hooks/use-trading-goals";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { PlusCircle, Loader2 } from "lucide-react";
import GoalForm from "./goal-form";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function GoalList() {
  const { 
    goals, 
    activeGoals, 
    achievedGoals, 
    missedGoals,
    isLoading,
    error,
    refetch
  } = useTradingGoals();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("active");

  const handleAddComplete = () => {
    setIsAddDialogOpen(false);
    refetch();
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Trading Goals</h2>
          <Skeleton className="h-9 w-[120px]" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-[300px] w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          There was a problem loading your trading goals. Please try refreshing the page.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Trading Goals</h2>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <PlusCircle className="h-4 w-4" />
              New Goal
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <div className="py-4">
              <h2 className="text-xl font-bold mb-4">Create a New Trading Goal</h2>
              <GoalForm onComplete={handleAddComplete} />
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs 
        defaultValue="active" 
        value={activeTab} 
        onValueChange={setActiveTab}
        className="w-full"
      >
        <TabsList className="mb-4">
          <TabsTrigger value="active" className="flex items-center gap-2">
            Active
            {activeGoals.length > 0 && (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs">
                {activeGoals.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="achieved" className="flex items-center gap-2">
            Achieved
            {achievedGoals.length > 0 && (
              <span className="rounded-full bg-green-500/10 px-2 py-0.5 text-xs">
                {achievedGoals.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="missed" className="flex items-center gap-2">
            Missed
            {missedGoals.length > 0 && (
              <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-xs">
                {missedGoals.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="all">All Goals</TabsTrigger>
        </TabsList>

        <TabsContent value="active">
          {activeGoals.length === 0 ? (
            <div className="text-center py-10 border rounded-lg">
              <h3 className="text-lg font-medium mb-2">No Active Goals</h3>
              <p className="text-muted-foreground mb-4">
                Create a new trading goal to track your progress
              </p>
              <Button 
                variant="outline"
                onClick={() => setIsAddDialogOpen(true)}
              >
                Create Your First Goal
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeGoals.map((goal: TradingGoal) => (
                <GoalCard key={goal.id} goal={goal} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="achieved">
          {achievedGoals.length === 0 ? (
            <div className="text-center py-10 border rounded-lg">
              <h3 className="text-lg font-medium mb-2">No Achieved Goals Yet</h3>
              <p className="text-muted-foreground mb-4">
                Active goals will appear here once they're achieved
              </p>
              {activeGoals.length === 0 && (
                <Button 
                  variant="outline"
                  onClick={() => setIsAddDialogOpen(true)}
                >
                  Create a Goal
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {achievedGoals.map((goal: TradingGoal) => (
                <GoalCard key={goal.id} goal={goal} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="missed">
          {missedGoals.length === 0 ? (
            <div className="text-center py-10 border rounded-lg">
              <h3 className="text-lg font-medium mb-2">No Missed Goals</h3>
              <p className="text-muted-foreground">
                Great job staying on track with your goals!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {missedGoals.map((goal: TradingGoal) => (
                <GoalCard key={goal.id} goal={goal} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="all">
          {goals.length === 0 ? (
            <div className="text-center py-10 border rounded-lg">
              <h3 className="text-lg font-medium mb-2">No Goals Found</h3>
              <p className="text-muted-foreground mb-4">
                Start by creating your first trading goal
              </p>
              <Button 
                variant="outline"
                onClick={() => setIsAddDialogOpen(true)}
              >
                Create a Goal
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {goals.map((goal: TradingGoal) => (
                <GoalCard key={goal.id} goal={goal} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}