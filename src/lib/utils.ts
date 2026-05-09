import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(num: number): string {
  if (num >= 10000) {
    return `${(num / 10000).toFixed(1)}w`
  }
  return num.toString()
}

export function gradeColor(grade: string): string {
  const colors: Record<string, string> = {
    HG: "bg-blue-500",
    RG: "bg-red-500",
    MG: "bg-purple-500",
    PG: "bg-yellow-500",
    SD: "bg-green-500",
    EG: "bg-gray-500",
    RE: "bg-orange-500",
    FM: "bg-pink-500",
    HGUC: "bg-blue-500",
    HGGTO: "bg-blue-500",
    MGEX: "bg-purple-600",
    PGU: "bg-yellow-600",
  }

  return colors[grade] || "bg-gray-400"
}
