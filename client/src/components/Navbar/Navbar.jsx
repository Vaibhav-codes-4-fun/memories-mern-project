import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  AppBar,
  Typography,
  Toolbar,
  Avatar,
  Button,
  TextField,
  Box,
  Stack,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { getPostsBySearch } from "../../features/posts/postsSlice";
import { logout } from "../../features/auth/authSlice";
import memories from "../../images/memories.png";

const Navbar = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");

  const handleLogout = () => {
    dispatch(logout(navigate));
  };

  const handleSearch = () => {
    const trimmed = search.trim();
    if (trimmed) {
      dispatch(getPostsBySearch({ search: trimmed, tags: "" }));
      navigate(`/posts/search?searchQuery=${trimmed}`);
    } else {
      navigate("/posts");
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <AppBar
      position="static"
      color="inherit"
      sx={{
        borderRadius: 4,
        mb: 3,
        p: 1,
        boxShadow: 3,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Toolbar sx={{ justifyContent: "space-between", flexWrap: "wrap" }}>
        {/* === Left Section: Logo + Brand === */}
        <Box
          component={Link}
          to="/"
          sx={{
            display: "flex",
            alignItems: "center",
            textDecoration: "none",
            color: "inherit",
          }}
        >
          <img
            src={memories}
            alt="icon"
            height="40"
            style={{ marginRight: 10 }}
          />
          <Typography variant="h5" sx={{ fontWeight: "bold" }}>
            Memories
          </Typography>
        </Box>

        {/* === Middle: Search === */}
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{
            flexGrow: 1,
            justifyContent: "center",
            mx: 2,
            minWidth: "300px",
          }}
        >
          <TextField
            label="Search Memories"
            variant="outlined"
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <Button
            variant="contained"
            color="primary"
            onClick={handleSearch}
            sx={{ height: "40px" }}
          >
            <SearchIcon />
          </Button>
        </Stack>

        {/* === Right Section: Auth === */}
        {user ? (
          <Stack direction="row" alignItems="center" spacing={2}>
            <Avatar
              alt={user.name}
              src={user.picture || ""}
              sx={{ bgcolor: "#1976d2", textTransform: "uppercase" }}
            >
              {user.name?.charAt(0)}
            </Avatar>
            <Typography variant="h6">{user.name}</Typography>
            <Button
              variant="contained"
              color="secondary"
              onClick={handleLogout}
            >
              Logout
            </Button>
          </Stack>
        ) : (
          <Button
            component={Link}
            to="/auth"
            variant="contained"
            color="primary"
          >
            Sign In
          </Button>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
