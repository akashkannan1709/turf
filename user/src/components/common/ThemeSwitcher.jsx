import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const ThemeSwitcher = () => {
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <button className="btn btn-ghost btn-circle" onClick={toggleTheme}>
      {isDarkMode ? <Sun /> : <Moon />}
    </button>
  );
};

export default ThemeSwitcher;
