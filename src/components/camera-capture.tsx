import { CameraView, type CameraType, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { useRef, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import type { CapturedPhoto } from "@/types/subject";

type CameraCaptureProps = {
  onCaptured: (photo: CapturedPhoto) => void;
};

export function CameraCapture({ onCaptured }: CameraCaptureProps) {
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>("back");
  const [isPickingPhoto, setIsPickingPhoto] = useState(false);
  const [isTakingPhoto, setIsTakingPhoto] = useState(false);
  const [isReady, setIsReady] = useState(false);

  if (!permission) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#0f172a" }}>
        <ActivityIndicator color="#f8fafc" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={{ flex: 1, justifyContent: "center", gap: 20, padding: 28, backgroundColor: "#f8fafc" }}>
        <Text selectable style={{ color: "#0f172a", fontSize: 28, fontWeight: "700", lineHeight: 34 }}>
          需要相机权限
        </Text>
        <Text selectable style={{ color: "#475569", fontSize: 16, lineHeight: 24 }}>
          开启后可以拍摄物品照片并生成剪纸图。
        </Text>
        <Pressable
          onPress={requestPermission}
          style={({ pressed }) => ({
            alignSelf: "flex-start",
            borderRadius: 14,
            backgroundColor: pressed ? "#334155" : "#0f172a",
            paddingHorizontal: 18,
            paddingVertical: 13,
          })}
        >
          <Text style={{ color: "#ffffff", fontSize: 16, fontWeight: "700" }}>允许访问相机</Text>
        </Pressable>
      </View>
    );
  }

  const takePhoto = async () => {
    if (!cameraRef.current || isTakingPhoto || isPickingPhoto || !isReady) {
      return;
    }

    setIsTakingPhoto(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.92,
        skipProcessing: false,
      });

      onCaptured({
        uri: photo.uri,
        width: photo.width,
        height: photo.height,
      });
    } finally {
      setIsTakingPhoto(false);
    }
  };

  const pickPhoto = async () => {
    if (isTakingPhoto || isPickingPhoto) {
      return;
    }

    setIsPickingPhoto(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 1,
      });

      const asset = result.assets?.[0];
      if (!result.canceled && asset) {
        onCaptured({
          uri: asset.uri,
          width: asset.width,
          height: asset.height,
        });
      }
    } finally {
      setIsPickingPhoto(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#020617" }}>
      <CameraView
        ref={cameraRef}
        animateShutter
        facing={facing}
        mode="picture"
        onCameraReady={() => setIsReady(true)}
        style={{ flex: 1 }}
      />

      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          inset: 0,
          borderWidth: 14,
          borderColor: "rgba(255,255,255,0.12)",
        }}
      />

      <View
        style={{
          position: "absolute",
          left: 20,
          right: 20,
          bottom: 34,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Pressable
          accessibilityLabel="从图库选择照片"
          disabled={isTakingPhoto || isPickingPhoto}
          onPress={pickPhoto}
          style={({ pressed }) => ({
            height: 54,
            width: 54,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 27,
            backgroundColor: pressed ? "rgba(255,255,255,0.32)" : "rgba(255,255,255,0.22)",
            opacity: isTakingPhoto || isPickingPhoto ? 0.55 : 1,
          })}
        >
          <Text style={{ color: "#ffffff", fontSize: 24 }}>▧</Text>
        </Pressable>

        <Pressable
          accessibilityLabel="拍照"
          disabled={isTakingPhoto || isPickingPhoto || !isReady}
          onPress={takePhoto}
          style={({ pressed }) => ({
            height: 82,
            width: 82,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 41,
            backgroundColor: "rgba(255,255,255,0.28)",
            opacity: isTakingPhoto || isPickingPhoto || !isReady ? 0.55 : 1,
            transform: [{ scale: pressed ? 0.96 : 1 }],
          })}
        >
          <View
            style={{
              height: 62,
              width: 62,
              borderRadius: 31,
              backgroundColor: "#ffffff",
            }}
          />
        </Pressable>

        <Pressable
          accessibilityLabel="切换摄像头"
          disabled={isTakingPhoto || isPickingPhoto}
          onPress={() => setFacing((current) => (current === "back" ? "front" : "back"))}
          style={({ pressed }) => ({
            height: 54,
            width: 54,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 27,
            backgroundColor: pressed ? "rgba(255,255,255,0.32)" : "rgba(255,255,255,0.22)",
            opacity: isTakingPhoto || isPickingPhoto ? 0.55 : 1,
          })}
        >
          <Text style={{ color: "#ffffff", fontSize: 26 }}>↺</Text>
        </Pressable>
      </View>
    </View>
  );
}
