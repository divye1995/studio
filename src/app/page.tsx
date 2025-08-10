"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ChefHat, Sparkles, UtensilsCrossed, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { generateRecipeAction, filterIngredientsAction } from "@/app/actions";
import type { SavedRecipe, CategorizedIngredients, GeneratedRecipe } from "@/lib/types";
import RecipeCard from "@/components/recipe-card";

const formSchema = z.object({
  ingredients: z.string().min(3, {
    message: "Please enter at least a few ingredients.",
  }),
});

export default function Home() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [currentRecipe, setCurrentRecipe] = useState<GeneratedRecipe | null>(null);
  const [categorizedIngredients, setCategorizedIngredients] = useState<CategorizedIngredients | null>(null);
  const [savedRecipes, setSavedRecipes] = useState<SavedRecipe[]>([]);

  useEffect(() => {
    try {
      const item = window.localStorage.getItem('savedRecipes');
      const recipes = item ? JSON.parse(item) : [];
      setSavedRecipes(recipes);
    } catch (error) {
      console.error("Failed to load saved recipes from localStorage", error);
    }
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      ingredients: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setCurrentRecipe(null);
    setCategorizedIngredients(null);
    try {
      const recipe = await generateRecipeAction(values.ingredients);
      setCurrentRecipe(recipe);

      const recipeString = `Title: ${recipe.title}\n\nIngredients: ${recipe.ingredients}\n\nInstructions: ${recipe.instructions}`;
      const filtered = await filterIngredientsAction(values.ingredients, recipeString);
      setCategorizedIngredients(filtered);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  }

  const saveCurrentRecipe = () => {
    if (!currentRecipe) return;
    const newRecipe: SavedRecipe = { ...currentRecipe, id: new Date().toISOString() };
    const updatedRecipes = [...savedRecipes, newRecipe];
    setSavedRecipes(updatedRecipes);
    localStorage.setItem('savedRecipes', JSON.stringify(updatedRecipes));
    toast({
      title: "Recipe Saved!",
      description: `"${currentRecipe.title}" has been added to your collection.`,
    });
  };

  const deleteRecipe = (id: string) => {
    const recipeToDelete = savedRecipes.find(r => r.id === id);
    const updatedRecipes = savedRecipes.filter((recipe) => recipe.id !== id);
    setSavedRecipes(updatedRecipes);
    localStorage.setItem('savedRecipes', JSON.stringify(updatedRecipes));
    if (recipeToDelete) {
      toast({
        title: "Recipe Deleted",
        description: `"${recipeToDelete.title}" has been removed.`,
      });
    }
  };

  return (
    <div className="min-h-screen">
      <header className="py-8">
        <div className="container mx-auto text-center">
          <div className="flex justify-center items-center gap-4">
            <ChefHat className="w-12 h-12 text-primary" />
            <h1 className="text-4xl md:text-5xl font-headline font-bold text-primary">
              Fridge Feast
            </h1>
          </div>
          <p className="mt-4 text-lg text-muted-foreground">
            What culinary masterpiece is hiding in your fridge?
          </p>
        </div>
      </header>

      <main className="container mx-auto pb-16 px-4">
        <div className="max-w-2xl mx-auto">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="ingredients"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-lg font-semibold">Your Ingredients</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., chicken breast, broccoli, garlic, olive oil, lemon"
                        className="resize-none"
                        rows={4}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <UtensilsCrossed className="mr-2 h-4 w-4 animate-spin" />
                    Crafting your recipe...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate Recipe
                  </>
                )}
              </Button>
            </form>
          </Form>
        </div>
        
        <div className="mt-12 max-w-4xl mx-auto">
          {isLoading && (
            <div>
              <Skeleton className="h-8 w-3/4 mx-auto mb-4" />
              <Skeleton className="h-4 w-1/2 mx-auto mb-8" />
              <div className="space-y-6">
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-64 w-full" />
              </div>
            </div>
          )}

          {!isLoading && !currentRecipe && (
             <Alert className="text-center">
              <UtensilsCrossed className="h-4 w-4" />
              <AlertTitle>Ready to Cook?</AlertTitle>
              <AlertDescription>
                Enter your ingredients above and let us whip up a recipe for you.
              </AlertDescription>
            </Alert>
          )}

          {currentRecipe && (
            <RecipeCard
              recipe={currentRecipe}
              categorizedIngredients={categorizedIngredients}
              onSave={saveCurrentRecipe}
            />
          )}
        </div>

        {savedRecipes.length > 0 && (
          <>
            <Separator className="my-12" />
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold font-headline text-center mb-8">Your Saved Recipes</h2>
              <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2">
                {savedRecipes.map((recipe) => (
                  <RecipeCard key={recipe.id} recipe={recipe} onDelete={deleteRecipe} />
                ))}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
