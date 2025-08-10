import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Bot, User, CornerDownLeft, Loader2 } from "lucide-react";
import { chatAboutRecipeAction } from "@/app/actions";
import type { SavedRecipe } from "@/lib/types";

interface ChatInterfaceProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  recipes: SavedRecipe[];
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ isOpen, onOpenChange, recipes }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', content: inputValue };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      const response = await chatAboutRecipeAction({ query: inputValue, recipes });
      const assistantMessage: ChatMessage = { role: 'assistant', content: response.response };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      toast({
        variant: "destructive",
        title: "Chat Error",
        description: errorMessage,
      });
      // remove the user message if the call fails
      setMessages(prev => prev.slice(0, prev.length -1));
    } finally {
      setIsLoading(false);
    }
  };

  const recipeTitles = recipes.map(r => r.title).join(', ');

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg flex flex-col">
        <SheetHeader>
          <SheetTitle>Chat with your Chef</SheetTitle>
          <SheetDescription>
            Ask anything about {recipes.length > 1 ? `${recipes.length} recipes` : `"${recipeTitles}"`}.
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="flex-1 my-4 pr-4">
          <div className="space-y-4">
            {messages.length === 0 && (
              <div className="text-center text-muted-foreground p-8">
                <Bot className="mx-auto h-12 w-12 mb-4" />
                <p>No messages yet. Start the conversation!</p>
                <p className="text-sm">e.g., "Which of these is vegetarian?" or "How can I make the pasta dish spicy?"</p>
              </div>
            )}
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex items-start gap-3 ${
                  message.role === 'user' ? 'justify-end' : ''
                }`}
              >
                {message.role === 'assistant' && <Bot className="w-6 h-6 flex-shrink-0 text-primary" />}
                <div
                  className={`rounded-lg px-4 py-2 max-w-[80%] ${
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  }`}
                >
                  <p className="text-sm">{message.content}</p>
                </div>
                 {message.role === 'user' && <User className="w-6 h-6 flex-shrink-0" />}
              </div>
            ))}
             {isLoading && (
                <div className="flex items-start gap-3">
                  <Bot className="w-6 h-6 flex-shrink-0 text-primary" />
                  <div className="rounded-lg px-4 py-2 bg-muted">
                    <Loader2 className="w-5 h-5 animate-spin" />
                  </div>
                </div>
              )}
          </div>
        </ScrollArea>
        <SheetFooter>
          <form onSubmit={handleSendMessage} className="w-full flex items-center gap-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask about your recipes..."
              disabled={isLoading}
            />
            <Button type="submit" size="icon" disabled={isLoading || !inputValue.trim()}>
              <CornerDownLeft className="w-4 h-4" />
            </Button>
          </form>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};

export default ChatInterface;
