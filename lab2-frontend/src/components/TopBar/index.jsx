import React, { useState, useEffect, useContext, useRef } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Checkbox,
  FormControlLabel,
  Button,
} from "@mui/material";
import { useLocation, matchPath } from "react-router-dom";
import { AdvancedFeaturesContext } from "../../AdvancedFeaturesContext";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

const API = "https://nlszgh-8081.csb.app";

function TopBar({ user, onLogout, onPhotoUploaded }) {
  const location = useLocation();
  const { advancedFeaturesEnabled, setAdvancedFeaturesEnabled } = useContext(
    AdvancedFeaturesContext
  );
  const [title, setTitle] = useState("");
  const fileInputRef = useRef(null);

  const loadUserInfo = async (id, isPhotoPage = false) => {
    try {
      const userData = await fetchModel(`/user/${id}`);
      setTitle(
        isPhotoPage ? `Photos of ${userData.last_name}` : userData.last_name
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    const token = localStorage.getItem("token");
    await fetch(`${API}/admin/logout`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    onLogout();
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("photo", file);

    try {
      const res = await fetch(`${API}/photos/new`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (res.ok) {
        alert("Upload ảnh thành công!");
        onPhotoUploaded();
      } else {
        alert("Upload thất bại");
      }
    } catch (err) {
      alert("Có lỗi xảy ra");
    }
    e.target.value = "";
  };

  useEffect(() => {
    const path = location.pathname;
    const matchUser = matchPath("/users/:userId", path);
    const matchPhoto = matchPath("/photos/:userId", path);

    if (matchUser?.params?.userId) {
      loadUserInfo(matchUser.params.userId);
      return;
    }
    if (matchPhoto?.params?.userId) {
      loadUserInfo(matchPhoto.params.userId, true);
      return;
    }
    setTitle("");
  }, [location.pathname]);

  return (
    <AppBar position="absolute" className="topbar-appBar">
      <Toolbar>
        <Typography variant="h5">Lê Doãn Trung - B23DCCN854</Typography>

        <Box sx={{ flexGrow: 1 }} />

        {user && (
          <>
            <Typography sx={{ mr: 2 }}>Xin chào, {user.first_name}</Typography>

            <input
              type="file"
              ref={fileInputRef}
              style={{ display: "none" }}
              accept="image/*"
              onChange={handleUpload}
            />
            <Button
              color="inherit"
              onClick={() => fileInputRef.current.click()}
              sx={{ mr: 1 }}
            >
              Thêm ảnh
            </Button>

            <Button color="inherit" onClick={handleLogout} sx={{ mr: 2 }}>
              Đăng xuất
            </Button>
          </>
        )}

        {!user && <Typography sx={{ mr: 2 }}>Vui lòng đăng nhập</Typography>}

        <FormControlLabel
          control={
            <Checkbox
              checked={advancedFeaturesEnabled}
              onChange={(e) => setAdvancedFeaturesEnabled(e.target.checked)}
              sx={{ color: "white", "&.Mui-checked": { color: "white" } }}
            />
          }
          label="Enable Advanced Features"
          sx={{ mr: 2 }}
        />

        <Typography variant="h5">{title}</Typography>
      </Toolbar>
    </AppBar>
  );
}

export default TopBar;
