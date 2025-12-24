import { useSelector } from "react-redux";
import { Pagination, PaginationItem, Stack, Typography } from "@mui/material";
import { Link } from "react-router-dom";

const Paginate = ({ page }) => {
  const { numberOfPages } = useSelector((state) => state.posts);

  if (!numberOfPages || numberOfPages <= 1) return null; // 🔹 hide pagination if only one page

  return (
    <Stack
      alignItems="center"
      spacing={2}
      sx={{
        py: 2,
        width: "100%",
      }}
    >
      <Typography variant="body2" color="text.secondary">
        Page {Number(page)} of {numberOfPages}
      </Typography>

      <Pagination
        count={numberOfPages}
        page={Number(page) || 1}
        variant="outlined"
        color="primary"
        shape="rounded"
        size="medium"
        siblingCount={1}
        boundaryCount={1}
        renderItem={(item) => (
          <PaginationItem
            {...item}
            component={Link}
            to={`/posts?page=${item.page}`}
          />
        )}
      />
    </Stack>
  );
};

export default Paginate;
