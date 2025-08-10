"use server";

import { generateRecipe as generateRecipeFlow, GenerateRecipeOutput } from "@/ai/flows/generate-recipe";
import { filterIngredients as filterIngredientsFlow, FilterIngredientsOutput } from "@/ai/flows/filter-ingredients";
import { chatAboutRecipe as chatAboutRecipeFlow, ChatRecipeInput, ChatRecipeOutput } from "@/ai/flows/chat-recipe";

export async function generateRecipeAction(ingredients: string): Promise<GeneratedRecipe> {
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

export async function chatAboutRecipeAction(input: ChatRecipeInput): Promise<ChatRecipeOutput> {
  if (!input.query.trim()) {
    throw new Error("Please enter a question to start the chat.");
  }
  if (!input.recipes || input.recipes.length === 0) {
    throw new Error("There are no recipes to chat about.");
  }
  try {
    const result = await chatAboutRecipeFlow(input);
    return result;
  } catch (error) {
    console.error("Error chatting about recipe:", error);
    throw new Error("I'm sorry, I can't chat right now. Please try again later.");
  }
}
