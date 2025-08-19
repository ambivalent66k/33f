import { Avatar, Button, SvgIcon, Typography } from "@mui/material";
import styles from "./UserProfileInfo.module.css";
import { useSelector } from "react-redux";
import { RootState } from "@app/store";
import { SystemUserRoleFromSolid } from "@admiral-ds/icons";
import { useEffect, useRef, useState } from "react";
import { useAppDispatch } from "@shared/lib/hooks/redux";
import { setUser } from "@entities/user/model/userSlice";

export const UserProfileInfo = () => {
  const dispatch = useAppDispatch();
  const user = useSelector((state: RootState) => state.user.profile);
  const [isUploading, setIsUploading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!user) return;
    
    try {
      const savedAvatarUrl = typeof window !== "undefined" ? localStorage.getItem("userAvatarUrl") : null;
      if (savedAvatarUrl && savedAvatarUrl !== user.photoUrl) {
        setAvatarUrl(savedAvatarUrl);
        dispatch(setUser({ ...user, photoUrl: savedAvatarUrl }));
      } else if (user.photoUrl) {
        setAvatarUrl(user.photoUrl);
      }
    } catch (error) {
      console.error("Ошибка при загрузке аватара из localStorage:", error);
    }
  }, [dispatch, user?.id]);

  if (!user) return null;

  const fullName = [user.lastName, user.firstName, user.patronymic].filter(Boolean).join(" ") || "Пользователь";

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    try {
      setIsUploading(true);
      
      const toDataUrl = (f: File) => new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(reader.error || new Error("read error"));
        reader.readAsDataURL(f);
      });
      
      const dataUrl = await toDataUrl(file);
      
      if (typeof window !== "undefined") {
        localStorage.setItem("userAvatarUrl", dataUrl);
      }
      
      setAvatarUrl(dataUrl);
      dispatch(setUser({ ...user, photoUrl: dataUrl }));
      
    } catch (error) {
      console.error("Ошибка при загрузке аватара:", error);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className={styles.profileBlock}>
      <div className={styles.avatarWrap}>
        <Avatar
          alt={fullName}
          src={avatarUrl}
          className={styles.avatar}
        />
        <div className={styles.avatarOverlay} onClick={handleAvatarClick} title={isUploading ? "Загрузка..." : "Изменить аватар"}>
          {isUploading ? "..." : "Изменить"}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className={styles.fileInput}
          onChange={handleFileChange}
        />
      </div>
      <Typography className={styles.profileName}>{fullName}</Typography>
      <Typography className={styles.profileRole}>{user.position || "Должность не указана"}</Typography>
      <Typography className={styles.profileDept}>{user.department || "Отдел не указан"}</Typography>
      <Button
        variant="contained"
        size="medium"
        className={styles.feedbackBtn}
        startIcon={
          <SvgIcon className={styles.buttonIcon}>
            <SystemUserRoleFromSolid />
          </SvgIcon>
        }
      >
        Обратная связь
      </Button>
    </div>
  );
};


