// This file holds the Genkit flow for generating recipes based on user-provided ingredients.

'use server';

/**
 * @fileOverview Recipe generation AI agent.
 *
 * - generateRecipe - A function that generates a recipe based on the provided ingredients.
 * - GenerateRecipeInput - The input type for the generateRecipe function.
 * - GenerateRecipeOutput - The return type for the generateRecipe function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateRecipeInputSchema = z.object({
  ingredients: z
    .string()
    .describe('A comma-separated list of ingredients available to use in the recipe.'),
});
export type GenerateRecipeInput = z.infer<typeof GenerateRecipeInputSchema>;

const GenerateRecipeOutputSchema = z.object({
  title: z.string().describe('The title of the recipe.'),
  ingredients: z.string().describe('A list of ingredients required for the recipe.'),
  instructions: z.string().describe('Step-by-step instructions for preparing the recipe.'),
});
export type GenerateRecipeOutput = z.infer<typeof GenerateRecipeOutputSchema>;

const ingredientImportanceTool = ai.defineTool({
  name: 'ingredientImportanceTool',
  description: 'Decides whether an ingredient is critical or optional for a recipe.',
  inputSchema: z.object({
    ingredientList: z.string().describe('A comma separated list of ingredients'),
    recipeTitle: z.string().describe('The title of the recipe'),
  }),
  outputSchema: z.object({
    criticalIngredients: z.string().describe('A comma separated list of ingredients that are critical and must be included in the recipe'),
    optionalIngredients: z.string().describe('A comma separated list of ingredients that can be optionally included in the recipe'),
  }),
},
async (input) => {
  // This is a simplified implementation. A real-world scenario might involve more complex logic.
  const allIngredients = input.ingredientList.split(',').map(s => s.trim());
  
  // For this example, we'll just assume all are critical.
  // A more advanced version could call another LLM or use a database.
  return {
    criticalIngredients: allIngredients.join(', '),
    optionalIngredients: '',
  };
});

export async function generateRecipe(input: GenerateRecipeInput): Promise<GenerateRecipeOutput> {
  return generateRecipeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateRecipePrompt',
  input: {schema: GenerateRecipeInputSchema},
  output: {schema: GenerateRecipeOutputSchema},
  tools: [ingredientImportanceTool],
  prompt: `You are a world-class chef specializing in creating recipes based on available ingredients.

  The user will provide a list of ingredients.
  
  Based on the ingredients provided, generate a delicious and easy-to-follow recipe. Use the ingredientImportanceTool to determine which ingredients are critical and which are optional for the recipe you just came up with.

  Ingredients: {{{ingredients}}}

  Format the output as follows:

  Title: [Recipe Title]
  Ingredients: [List of ingredients]
  Instructions: [Step-by-step instructions]`,
});

const generateRecipeFlow = ai.defineFlow(
  {
    name: 'generateRecipeFlow',
    inputSchema: GenerateRecipeInputSchema,
    outputSchema: GenerateRecipeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
