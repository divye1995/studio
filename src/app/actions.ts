"use server";

import { generateRecipe as generateRecipeFlow, GenerateRecipeOutput } from "@/ai/flows/generate-recipe";
import { filterIngredients as filterIngredientsFlow, FilterIngredientsOutput } from "@/ai/flows/filter-ingredients";

export async function generateRecipeAction(ingredients: string): Promise<GenerateRecipeOutput> {
  if (!ingredients.trim()) {
    throw new Error("Please enter some ingredients to get started.");
  }
  try {
    const result = await generateRecipeFlow({ ingredients });
    return result;
  } catch (error) {
    console.error("Error generating recipe:", error);
    throw new Error("We couldn't generate a recipe at this time. Please try again later.");
  }
}

export async function filterIngredientsAction(ingredients: string, recipe: string): Promise<FilterIngredientsOutput> {
  if (!ingredients.trim() || !recipe.trim()) {
    throw new Error("Ingredients and recipe details are required for filtering.");
  }
  try {
    const result = await filterIngredientsFlow({ ingredients, recipe });
    return result;
  } catch (error) {
    console.error("Error filtering ingredients:", error);
    throw new Error("We couldn't categorize the ingredients for this recipe.");
  }
}
