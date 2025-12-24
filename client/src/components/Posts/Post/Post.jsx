import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardActions,
  CardContent,
  CardMedia,
  Button,
  Typography,
  IconButton,
  Box,
} from "@mui/material";
import ThumbUpAltIcon from "@mui/icons-material/ThumbUpAlt";
import ThumbUpOffAltIcon from "@mui/icons-material/ThumbUpOffAlt";
import DeleteIcon from "@mui/icons-material/Delete";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import { formatDistanceToNow } from "date-fns";
import { likePost, deletePost } from "../../../features/posts/postsSlice";

const Post = ({ post }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const userId = user?._id;

  const handleLike = (e) => {
    e.stopPropagation();
    dispatch(likePost(post._id));
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    dispatch(deletePost(post._id));
  };

  const openPost = () => {
    navigate(`/posts/${post._id}`);
  };

  const hasLiked = post.likes.includes(userId);
  const likeCount = post.likes.length;

  const renderLikes = () => {
    if (likeCount === 0)
      return (
        <>
          <ThumbUpOffAltIcon fontSize="small" /> &nbsp;Like
        </>
      );

    if (hasLiked) {
      return (
        <>
          <ThumbUpAltIcon fontSize="small" />
          &nbsp;
          {likeCount > 2
            ? `You and ${likeCount - 1} others`
            : `${likeCount} like${likeCount > 1 ? "s" : ""}`}
        </>
      );
    }

    return (
      <>
        <ThumbUpOffAltIcon fontSize="small" /> &nbsp;
        {likeCount} {likeCount === 1 ? "Like" : "Likes"}
      </>
    );
  };

  const canEdit = user?.name === post.creator || user?.name === post.name;

  return (
    <Card
      raised
      elevation={6}
      onClick={openPost}
      sx={{
        borderRadius: 3,
        display: "flex",
        flexDirection: "column",
        height: "100%",
        cursor: "pointer",
        transition: "transform 0.2s ease",
        "&:hover": { transform: "scale(1.02)" },
      }}
    >
      {/* Image */}
      <CardMedia
        component="img"
        height="200"
        image={
          post.selectedFile ||
          "https://via.placeholder.com/400x200?text=No+Image"
        }
        alt={post.title}
        sx={{ objectFit: "cover" }}
      />

      {/* Creator Info + Edit */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        px={2}
        mt={2}
      >
        <Box>
          <Typography variant="subtitle1" fontWeight="bold">
            {post.creator || post.name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
          </Typography>
        </Box>

        {canEdit && (
          <IconButton
            size="small"
            onClick={(e) => e.stopPropagation()}
            aria-label="edit post"
          >
            <MoreHorizIcon />
          </IconButton>
        )}
      </Box>

      {/* Tags */}
      {post.tags?.length > 0 && (
        <Typography
          variant="body2"
          color="primary"
          px={2}
          mt={1}
          sx={{ wordWrap: "break-word" }}
        >
          {post.tags.map((tag) => `#${tag.trim()} `).join("")}
        </Typography>
      )}

      {/* Title */}
      <Typography variant="h6" px={2} mt={1} fontWeight="bold" gutterBottom>
        {post.title}
      </Typography>

      {/* Message */}
      <CardContent sx={{ flexGrow: 1, pb: 0 }}>
        <Typography variant="body2" color="text.secondary">
          {post.message.length > 100
            ? `${post.message.substring(0, 100)}...`
            : post.message}
        </Typography>
      </CardContent>

      {/* Actions */}
      <CardActions sx={{ px: 2, py: 1, justifyContent: "space-between" }}>
        <Button
          size="small"
          color="primary"
          disabled={!user}
          onClick={handleLike}
        >
          {renderLikes()}
        </Button>

        {canEdit && (
          <Button size="small" color="error" onClick={handleDelete}>
            <DeleteIcon fontSize="small" /> &nbsp;Delete
          </Button>
        )}
      </CardActions>
    </Card>
  );
};

export default Post;
