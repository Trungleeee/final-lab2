import React, { useState, useEffect } from "react";
import {
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
  Box,
} from "@mui/material";
import { Link, useNavigate } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

/**
 * Define UserList, a React component of Project 4.
 */
function UserList({ refreshKey }) {
  // ← nhận prop refreshKey
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchModel("/user/list")
      .then(setUsers)
      .catch((err) => console.error("Error fetching user list:", err));
  }, [refreshKey]); // ← thêm refreshKey vào dependency array

  return (
    <div>
      <Typography variant="h6" sx={{ padding: 2 }}>
        User List
      </Typography>
      <Divider />
      <List component="nav">
        {users.map((item) => (
          <React.Fragment key={item._id}>
            <ListItem disablePadding>
              <ListItemButton component={Link} to={`/users/${item._id}`}>
                <ListItemText
                  primary={`${item.first_name} ${item.last_name}`}
                />

                <Box
                  sx={{
                    backgroundColor: "blue",
                    color: "white",
                    borderRadius: "50%",
                    width: 24,
                    height: 24,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 1,
                    fontSize: 12,
                  }}
                >
                  {item.photoCount}
                </Box>
              </ListItemButton>

              {/* Tách nút đỏ RA NGOÀI ListItemButton */}
              <Box
                sx={{
                  backgroundColor: "red",
                  color: "white",
                  borderRadius: "50%",
                  width: 24,
                  height: 24,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 12,
                  cursor: "pointer",
                  marginRight: 1,
                }}
                onClick={() => navigate(`/comments/${item._id}`)}
              >
                {item.commentCount}
              </Box>
            </ListItem>
            <Divider />
          </React.Fragment>
        ))}
      </List>
    </div>
  );
}

export default UserList;
