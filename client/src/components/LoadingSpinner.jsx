// components/LoadingSpinner.jsx
import { Box, CircularProgress } from "@mui/material";

const LoadingSpinner = () => (
  <Box
    display="flex"
    justifyContent="center"
    alignItems="center"
    minHeight="60vh"
  >
    <CircularProgress />
  </Box>
);

export default LoadingSpinner;
