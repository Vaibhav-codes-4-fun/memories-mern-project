import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Paper,
  Typography,
  Button,
  TextField,
  Grid,
  IconButton,
  InputAdornment,
  Divider,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { GoogleLogin } from "@react-oauth/google";
import { signIn, signUp, googleSignIn } from "../../features/auth/authSlice";

const Auth = () => {
  const [isSignup, setIsSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, error } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user) navigate("/posts");
  }, [user, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (isSignup && formData.password !== formData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    if (isSignup) {
      dispatch(signUp({ formData, navigate }));
    } else {
      dispatch(signIn({ formData, navigate }));
    }
  };

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleShowPassword = () => setShowPassword((prev) => !prev);

  const googleSuccess = (response) => {
    dispatch(googleSignIn({ credential: response.credential, navigate }));
  };

  const googleError = () => console.error("Google Sign In failed");

  const switchMode = () => setIsSignup((prev) => !prev);

  return (
    <Container component="main" maxWidth="xs">
      <Paper
        elevation={6}
        sx={{
          padding: 4,
          marginTop: 8,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          borderRadius: 3,
        }}
      >
        <Typography variant="h5" gutterBottom fontWeight="bold">
          {isSignup ? "Sign Up" : "Sign In"}
        </Typography>

        {error && (
          <Typography color="error" variant="body2" sx={{ mb: 1 }}>
            {error}
          </Typography>
        )}

        <form onSubmit={handleSubmit} style={{ width: "100%" }}>
          <Grid container spacing={2}>
            {isSignup && (
              <>
                <Grid item xs={12} sm={6}>
                  <TextField
                    name="firstName"
                    label="First Name"
                    onChange={handleChange}
                    value={formData.firstName}
                    fullWidth
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    name="lastName"
                    label="Last Name"
                    onChange={handleChange}
                    value={formData.lastName}
                    fullWidth
                    required
                  />
                </Grid>
              </>
            )}
            <Grid item xs={12}>
              <TextField
                name="email"
                label="Email Address"
                onChange={handleChange}
                value={formData.email}
                type="email"
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                name="password"
                label="Password"
                onChange={handleChange}
                value={formData.password}
                type={showPassword ? "text" : "password"}
                fullWidth
                required
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={handleShowPassword}>
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            {isSignup && (
              <Grid item xs={12}>
                <TextField
                  name="confirmPassword"
                  label="Confirm Password"
                  onChange={handleChange}
                  value={formData.confirmPassword}
                  type="password"
                  fullWidth
                  required
                />
              </Grid>
            )}
          </Grid>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            color="primary"
            sx={{ mt: 3, mb: 2 }}
          >
            {isSignup ? "Sign Up" : "Sign In"}
          </Button>

          <Divider sx={{ my: 2 }}>or</Divider>

          <GoogleLogin onSuccess={googleSuccess} onError={googleError} />

          <Grid container justifyContent="flex-end">
            <Grid item>
              <Button onClick={switchMode} sx={{ mt: 1 }}>
                {isSignup
                  ? "Already have an account? Sign in"
                  : "Don’t have an account? Sign up"}
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Container>
  );
};

export default Auth;
