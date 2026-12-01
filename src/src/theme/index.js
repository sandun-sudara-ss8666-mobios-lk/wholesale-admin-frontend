import { createTheme } from "@mui/material/styles"
import { bizzPalette } from "./palette"
import { typography } from "./typography"
import { components } from "./components"

export const createAppTheme = () => {
  const theme = createTheme({
    palette: bizzPalette,
    typography,
    shape: {
      borderRadius: 8
    },
    shadows: [
      "none",
      "0 1px 2px 0 rgb(0 0 0 / 0.05)",
      "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
      "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
      "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
      "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
      ...Array(19).fill("none")
    ]
  })

  theme.components = components(theme)

  return theme
}
