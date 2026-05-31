import "./App.css";
import React, { useState } from "react";
import { Grid, Paper } from "@mui/material";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
} from "react-router-dom";
import { AdvancedFeaturesContext } from "./AdvancedFeaturesContext";

import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import UserComments from "./components/UserComments";
import LoginRegister from "./components/LoginRegister";

const App = () => {
  const [advancedFeaturesEnabled, setAdvancedFeaturesEnabled] = useState(false);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });
  const [refreshKey, setRefreshKey] = useState(0); // ← THÊM

  const triggerRefresh = () => setRefreshKey((prev) => prev + 1); // ← THÊM

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("token", userData.token);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  return (
    <AdvancedFeaturesContext.Provider
      value={{ advancedFeaturesEnabled, setAdvancedFeaturesEnabled }}
    >
      <Router>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            {/* ← truyền triggerRefresh xuống TopBar */}
            <TopBar
              user={user}
              onLogout={handleLogout}
              onPhotoUploaded={triggerRefresh}
            />
          </Grid>

          <div className="main-topbar-buffer" />

          <Grid item sm={3}>
            <Paper className="main-grid-item">
              {/* ← truyền refreshKey xuống UserList */}
              {user ? <UserList refreshKey={refreshKey} /> : null}
            </Paper>
          </Grid>

          <Grid item sm={9}>
            <Paper className="main-grid-item">
              <Routes>
                {user ? (
                  <>
                    <Route path="/users/:userId" element={<UserDetail />} />
                    {/* ← truyền triggerRefresh xuống UserPhotos */}
                    <Route
                      path="/photos/:userId"
                      element={<UserPhotos onCommentAdded={triggerRefresh} />}
                    />
                    <Route
                      path="/photos/:userId/:photoId"
                      element={<UserPhotos onCommentAdded={triggerRefresh} />}
                    />
                    <Route
                      path="/comments/:userId"
                      element={<UserComments />}
                    />
                    <Route
                      path="*"
                      element={<Navigate to={`/users/${user._id}`} />}
                    />
                  </>
                ) : (
                  <>
                    <Route
                      path="/login-register"
                      element={<LoginRegister onLogin={handleLogin} />}
                    />
                    <Route
                      path="*"
                      element={<Navigate to="/login-register" />}
                    />
                  </>
                )}
              </Routes>
            </Paper>
          </Grid>
        </Grid>
      </Router>
    </AdvancedFeaturesContext.Provider>
  );
};

export default App;
