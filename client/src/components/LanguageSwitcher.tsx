import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";

export default function LanguageSwitcher() {
  const [language, setLanguage] = useState("en");

  const languageOptions = [
    { value: "en", label: "EN" },
    { value: "hi", label: "हि" },
    { value: "te", label: "తె" }
  ];

  const handleLanguageChange = (value: string) => {
    setLanguage(value);
    // TODO: Implement actual language switching logic
    localStorage.setItem('selectedLanguage', value);
  };

  return (
    <Select value={language} onValueChange={handleLanguageChange}>
      <SelectTrigger className="w-16 text-sm border-gray-300" data-testid="select-language-switcher">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {languageOptions.map(option => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
