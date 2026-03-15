import { Search, X } from "lucide-react";
import { cn } from "../../lib/utils";
import { useEffect, useRef, useState } from "react";

interface AutoSearchSuggestionsProps {
  containerClassName?: string;
}

interface Suggestion {
  name: string;
  id: number;
}

interface Recipe {
  name: string;
  id: number;
  ingredients: string[];
}

export const AutoSearchSuggestions = ({
  containerClassName,
}: AutoSearchSuggestionsProps) => {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [searchSuggestions, setSearchSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [cacheResults, setCacheResults] = useState<
    Record<string, Suggestion[]>
  >({});
  const query = searchInput.trim().toLowerCase();
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const controllerRef = useRef<AbortController | null>(null);
  const fetchSuggestions = async () => {
    if (cacheResults[searchInput]) {
      setSearchSuggestions(cacheResults[searchInput]);
      return;
    }

    // cancel previous request
    if (controllerRef.current) {
      controllerRef.current.abort();
    }

    const controller = new AbortController();
    controllerRef.current = controller;

    try {
      const response = await fetch(
        `https://dummyjson.com/recipes/search?q=${searchInput}`,
        { signal: controller.signal },
      );

      const data = await response.json();

      setSearchSuggestions(data?.recipes);
      setRecipes(data.recipes);
      setCacheResults((prev) => ({
        ...prev,
        [searchInput]: data?.recipes,
      }));
    } catch (error: any) {
      if (error.name === "AbortError") {
        return;
      }
      console.error(error);
    }
  };
  useEffect(() => {
    if (!query) return;
    const timer = setTimeout(() => {
      fetchSuggestions();
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!searchSuggestions.length) return;

    if (e.key === "ArrowDown") {
      setActiveIndex((prev) =>
        prev < searchSuggestions.length - 1 ? prev + 1 : prev,
      );
    }

    if (e.key === "ArrowUp") {
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : prev));
    }

    if (e.key === "Enter" && activeIndex >= 0) {
      setSearchInput(searchSuggestions[activeIndex].name);
      setShowSuggestions(false);
    }
  };

  console.log("searchSuggestion", searchSuggestions);
  return (
    <div className="w-full flex flex-col gap-4 max-w-md mx-auto">
      <div
        className={cn(
          "rounded  border border-blue-300 focus-within:border-blue-600 w-full max-w-md",
          containerClassName,
        )}
      >
        <div className="flex justify-between items-center gap-2 px-4 py-2 h-12 w-full">
          <Search className="w-4 h-4 text-gray-400" />
          <input
            type="text"
            className="w-full  rounded border-0 outline-none placeholder:text-gray-400"
            value={searchInput}
            placeholder="Search recipes..."
            onChange={(e) => {
              setSearchInput(e.target.value);
              setActiveIndex(-1);
            }}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => {
              setTimeout(() => setShowSuggestions(false), 150);
            }}
            onKeyDown={handleKeyDown}
          />
          {searchInput.length > 0 && (
            <X className="w-4 h-4" onClick={() => setSearchInput("")} />
          )}
        </div>
        {showSuggestions && (
          <div className="max-h-75 overflow-y-auto">
            {searchSuggestions?.map((suggestion, index) => {
              return (
                <div
                  className={cn(
                    "px-4 py-1 cursor-pointer flex items-center gap-2 text-sm",
                    activeIndex === index && "bg-blue-200",
                    activeIndex !== index && "hover:bg-blue-100",
                  )}
                  key={suggestion?.id}
                  onMouseDown={() => {
                    setSearchInput(suggestion.name);
                    setShowSuggestions(false);
                  }}
                >
                  <Search className="w-4 h-4 text-gray-400" />
                  <span> {suggestion?.name}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div>
        Searched Recipes :
        {recipes.map((recipe) => {
          return (
            <div key={recipe.id}>
              {recipe.id}- {recipe.name}
            </div>
          );
        })}
      </div>
    </div>
  );
};
