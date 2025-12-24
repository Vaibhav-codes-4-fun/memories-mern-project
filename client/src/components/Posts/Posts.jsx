import { useSelector } from "react-redux";
import { Grid, CircularProgress, Typography, Box } from "@mui/material";
import Post from "./Post/Post";

const Posts = () => {
  const { posts, isLoading } = useSelector((state) => state.posts);

  // === Loading State ===
  if (isLoading)
    return (
      <Box display="flex" justifyContent="center" alignItems="center" mt={4}>
        <CircularProgress size="3rem" />
      </Box>
    );

  // === Empty State ===
  if (!posts || posts.length === 0) {
    if (isLoading) return <CircularProgress />;
    return <Typography>No posts found.</Typography>;
  }

  // === Posts Grid ===
  return (
    <Grid
      container
      alignItems="stretch"
      spacing={3}
      justifyContent="center"
      sx={{ mt: 1 }}
    >
      {posts.map((post) => (
        <Grid item key={post._id} xs={12} sm={6} md={4} lg={3}>
          <Post post={post} />
        </Grid>
      ))}
    </Grid>
  );
};

export default Posts;
