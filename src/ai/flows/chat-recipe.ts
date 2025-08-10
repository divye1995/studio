'use server';

/**
 * @fileOverview A recipe chat AI agent.
 *
 * - chatAboutRecipe - A function that handles chatting about recipes.
 * - ChatRecipeInput - The input type for the chatAboutRecipe function.
 * - ChatRecipeOutput - The return type for the chatAboutRecipe function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SavedRecipeSchema = z.object({
  id: z.string(),
  title: z.string(),
  ingredients: z.string(),
  instructions: z.string(),
});

const ChatRecipeInputSchema = z.object({
  query: z.string().describe('The user question about the recipes.'),
  recipes: z.array(SavedRecipeSchema).describe('A list of recipes to chat about.'),
});
export type ChatRecipeInput = z.f<typeof ChatRecipeInputSchema>;

const ChatRecipeOutputSchema = z.object({
  response: z.string().describe('The response from the AI assistant.'),
});
export type ChatRecipeOutput = z.f<typeof ChatRecipeOutputSchema>;

export async function chatAboutRecipe(input: ChatRecipeInput): Promise<ChatRecipeOutput> {
  return chatRecipeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'chatRecipePrompt',
  input: {schema: ChatRecipeInputSchema},
  output: {schema: ChatRecipeOutputSchema},
  prompt: `You are a friendly and helpful cooking assistant. The user will ask you questions about the following recipes they have saved.

  Recipes:
  {{#each recipes}}
  - Title: {{{this.title}}}
    Ingredients: {{{this.ingredients}}}
    Instructions: {{{this.instructions}}}
  {{/each}}
  
  User's question: {{{query}}}
  
  Your response should be helpful and directly answer the user's question based on the provided recipes. If the question is not about the recipes, politely steer the conversation back to cooking.`,
});

const chatRecipeFlow = ai.defineFlow(
  {
    name: 'chatRecipeFlow',
    inputSchema: ChatRecipeInputSchema,
    outputSchema: ChatRecipeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
