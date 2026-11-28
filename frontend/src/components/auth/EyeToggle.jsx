import React from "react";
import { Eye, EyeOff } from "lucide-react";

export const EyeToggle = ({ shown, onClick, testId }) => (
  <button type="button" onClick={onClick} aria-label={shown ? "Hide password" : "Show password"} data-testid={testId}
    className="-mr-2 flex h-11 w-11 items-center justify-center text-[#9AA7B7] hover:text-white">
    {shown ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
  </button>
);
