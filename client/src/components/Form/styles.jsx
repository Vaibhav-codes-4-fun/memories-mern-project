import { styled } from "@mui/material/styles";
import Paper from "@mui/material/Paper";

// Root container for the form section
export const Root = styled("div")(({ theme }) => ({
  "& .MuiTextField-root": {
    margin: theme.spacing(1),
  },
}));

// Styled MUI Paper (renamed to avoid confusion)
export const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  borderRadius: theme.shape.borderRadius * 2,
  boxShadow: theme.shadows[3],
}));

// Form wrapper
export const Form = styled("form")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "center",
  width: "100%",
  gap: theme.spacing(1.5),
}));

// File input container
export const FileInput = styled("div")(({ theme }) => ({
  width: "100%",
  margin: theme.spacing(1.5, 0),
}));

// Button section for consistent spacing
export const ButtonSubmit = styled("div")(({ theme }) => ({
  marginBottom: theme.spacing(2),
  width: "100%",
}));
