"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SavedRecipe, GeneratedRecipe, CategorizedIngredients } from "@/lib/types";
import { Save, Trash2, Info, CheckCircle, HelpCircle, MessageCircle } from "lucide-react";
import React from 'react';

interface RecipeCardProps {
  recipe: SavedRecipe | GeneratedRecipe;
  categorizedIngredients?: CategorizedIngredients | null;
  onSave?: () => void;
  onDelete?: (id: string) => void;
  onChat?: (recipe: SavedRecipe) => void;
}

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, categorizedIngredients, onSave, onDelete, onChat }) => {
  const isSaved = 'id' in recipe;

  const renderIngredients = () => {
    if (categorizedIngredients) {
      return (
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold mb-2 flex items-center">
              <CheckCircle className="w-4 h-4 mr-2 text-primary" />
              Critical Ingredients
            </h4>
            <div className="flex flex-wrap gap-2">
              {categorizedIngredients.criticalIngredients.map((ing, i) => <Badge key={i} variant="default">{ing}</Badge>)}
            </div>
          </div>
          {categorizedIngredients.optionalIngredients.length > 0 && (
            <div>
              <h4 className="font-semibold mb-2 flex items-center">
                <HelpCircle className="w-4 h-4 mr-2 text-accent" />
                Optional Ingredients
              </h4>
              <div className="flex flex-wrap gap-2">
                {categorizedIngredients.optionalIngredients.map((ing, i) => <Badge key={i} variant="secondary">{ing}</Badge>)}
              </div>
            </div>
          )}
          {categorizedIngredients.explanation && (
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger>
                  <Info className="w-4 h-4 mr-2" /> Why are some ingredients optional?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {categorizedIngredients.explanation}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          )}
        </div>
      );
    }
    return (
      <ul className="list-disc list-inside space-y-1">
        {recipe.ingredients.split(',').map((ing, i) => (
          <li key={i}>{ing.trim()}</li>
        ))}
      </ul>
    );
  };

  const renderInstructions = () => {
    const instructionsList = recipe.instructions.split(/\n/).filter(line => line.trim() !== "");
    return (
      <ol className="list-decimal list-inside space-y-2">
        {instructionsList.map((step, i) => (
          <li key={i} className="pl-2">{step.replace(/^\d+\.\s*/, '')}</li>
        ))}
      </ol>
    );
  };

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">{recipe.title}</CardTitle>
        <CardDescription>A delicious recipe generated just for you.</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow space-y-6">
        <div>
          <h3 className="text-xl font-semibold font-headline mb-3">Ingredients</h3>
          {renderIngredients()}
        </div>
        <div>
          <h3 className="text-xl font-semibold font-headline mb-3">Instructions</h3>
          {renderInstructions()}
        </div>
      </CardContent>
      <CardFooter>
        <div className="flex justify-end w-full gap-2">
           {onSave && !isSaved && (
            <Button onClick={onSave}><Save className="mr-2" /> Save Recipe</Button>
          )}
          {onChat && isSaved && (
            <Button variant="outline" onClick={() => onChat(recipe)}>
              <MessageCircle className="mr-2" /> Chat
            </Button>
          )}
          {onDelete && isSaved && (
            <Button variant="destructive" onClick={() => onDelete(recipe.id)}>
              <Trash2 className="mr-2" /> Delete
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
};

export default RecipeCard;
