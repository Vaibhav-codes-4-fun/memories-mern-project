import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Paper,
  Typography,
  Divider,
  TextField,
  Button,
  Grid,
  CircularProgress,
  Box,
} from "@mui/material";
import { formatDistanceToNow } from "date-fns";
import {
  getPost,
  getPostsBySearch,
  commentPost,
} from "../../features/posts/postsSlice";

const PostDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { post, posts, isLoading } = useSelector((state) => state.posts);
  const { user } = useSelector((state) => state.auth);
  const [comment, setComment] = useState("");

  // Fetch the selected post
  useEffect(() => {
    if (id) dispatch(getPost(id));
  }, [id, dispatch]);

  // Fetch recommended posts based on tags
  useEffect(() => {
    if (post?.tags?.length) {
      dispatch(getPostsBySearch({ search: "none", tags: post.tags.join(",") }));
    }
  }, [post, dispatch]);

  const handleComment = () => {
    if (!comment.trim()) return;
    dispatch(commentPost({ value: `${user?.name}: ${comment}`, id }));
    setComment("");
  };

  if (isLoading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="60vh"
      >
        <CircularProgress size="3rem" />
      </Box>
    );
  }

  if (!post || !post._id) {
    return (
      <Typography align="center" sx={{ mt: 4 }}>
        Post not found.
      </Typography>
    );
  }

  const recommendedPosts =
    Array.isArray(posts) && post?._id
      ? posts.filter(({ _id }) => _id !== post._id)
      : [];

  const openPost = (_id) => navigate(`/posts/${_id}`);

  return (
    <Paper elevation={6} sx={{ padding: 3, borderRadius: 3 }}>
      {/* Post Header */}
      <Typography variant="h3" gutterBottom fontWeight="bold">
        {post.title}
      </Typography>

      {/* Tags */}
      <Typography gutterBottom variant="h6" color="primary">
        {Array.isArray(post.tags)
          ? post.tags.map((tag) => (
              <Link
                key={tag}
                to={`/tags/${tag}`}
                style={{
                  textDecoration: "none",
                  color: "#1976d2",
                  marginRight: 8,
                }}
              >
                #{tag}
              </Link>
            ))
          : typeof post.tags === "string"
          ? post.tags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
              .map((tag) => (
                <Link
                  key={tag}
                  to={`/tags/${tag}`}
                  style={{
                    textDecoration: "none",
                    color: "#1976d2",
                    marginRight: 8,
                  }}
                >
                  #{tag}
                </Link>
              ))
          : null}
      </Typography>

      {/* Content */}
      <Typography gutterBottom variant="body1">
        {post.message}
      </Typography>

      {/* Creator + Date */}
      <Typography variant="subtitle1" color="text.secondary">
        Created by: <strong>{post.creator || post.name}</strong>
      </Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        {post.createdAt
          ? formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })
          : "Just now"}
      </Typography>

      {/* Image */}
      {post?.selectedFile && (
        <Box display="flex" justifyContent="center" my={2}>
          <img
            src={post.selectedFile}
            alt={post.title}
            width="100%"
            style={{
              maxWidth: 500,
              borderRadius: 8,
              boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
            }}
          />
        </Box>
      )}

      <Divider sx={{ my: 3 }} />

      {/* Comments */}
      <Typography variant="h6" gutterBottom>
        Comments
      </Typography>
      {post.comments?.length > 0 ? (
        post.comments.map((c, i) => (
          <Typography key={i} variant="subtitle2" gutterBottom>
            {c}
          </Typography>
        ))
      ) : (
        <Typography variant="body2" color="text.secondary">
          No comments yet.
        </Typography>
      )}

      <TextField
        fullWidth
        multiline
        rows={3}
        label="Add a comment"
        variant="outlined"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        sx={{ my: 2 }}
      />
      <Button
        variant="contained"
        color="primary"
        disabled={!user || !comment.trim()}
        onClick={handleComment}
        fullWidth
      >
        Comment
      </Button>

      <Divider sx={{ my: 3 }} />

      {/* Recommended Posts */}
      {recommendedPosts.length > 0 && (
        <>
          <Typography variant="h6" gutterBottom>
            You might also like
          </Typography>
          <Grid container spacing={2}>
            {recommendedPosts.map(
              ({ title, _id, creator, message, likes, selectedFile }) => (
                <Grid
                  item
                  key={_id}
                  xs={12}
                  sm={6}
                  md={4}
                  onClick={() => openPost(_id)}
                  sx={{
                    cursor: "pointer",
                    transition: "transform 0.2s",
                    "&:hover": { transform: "scale(1.02)" },
                  }}
                >
                  <Paper sx={{ padding: 2 }}>
                    <Typography variant="h6" gutterBottom>
                      {title}
                    </Typography>
                    <Typography variant="subtitle2" color="text.secondary">
                      {creator}
                    </Typography>
                    <Typography variant="body2" noWrap>
                      {message}
                    </Typography>
                    <Typography variant="caption" display="block" mt={1}>
                      Likes: {likes.length}
                    </Typography>
                    {selectedFile && (
                      <img
                        src={selectedFile}
                        alt={title}
                        width="100%"
                        style={{
                          borderRadius: 6,
                          marginTop: 8,
                        }}
                      />
                    )}
                  </Paper>
                </Grid>
              )
            )}
          </Grid>
        </>
      )}
    </Paper>
  );
};

export default PostDetails;
