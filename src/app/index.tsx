import { Stack } from "expo-router";
import * as MediaLibrary from "expo-media-library";
import { useRef, useState } from "react";
import { ActivityIndicator, Alert, Text, View } from "react-native";
import { captureRef } from "react-native-view-shot";

import { CameraCapture } from "@/components/camera-capture";
import { PaperCutResult } from "@/components/paper-cut-result";
import { extractSubject } from "@/lib/subject-extraction";
import type { CapturedPhoto, SubjectExtraction } from "@/types/subject";

export default function Index() {
  const artworkRef = useRef<View>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<CapturedPhoto | null>(null);
  const [extraction, setExtraction] = useState<SubjectExtraction | null>(null);
  const [generatedUri, setGeneratedUri] = useState<string>();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleCaptured = async (photo: CapturedPhoto) => {
    setCapturedPhoto(photo);
    setExtraction(null);
    setGeneratedUri(undefined);
    setIsProcessing(true);

    try {
      setExtraction(await extractSubject(photo));
    } finally {
      setIsProcessing(false);
    }
  };

  const retake = () => {
    setCapturedPhoto(null);
    setExtraction(null);
    setGeneratedUri(undefined);
    setIsProcessing(false);
  };

  const saveGeneratedImage = async () => {
    if (!artworkRef.current) {
      return;
    }

    setIsSaving(true);
    try {
      const uri = await captureRef(artworkRef, {
        format: "png",
        quality: 1,
        result: "tmpfile",
      });

      const permission = await MediaLibrary.requestPermissionsAsync(true);
      if (!permission.granted) {
        Alert.alert("无法保存", "请允许保存图片到相册。");
        return;
      }

      await MediaLibrary.saveToLibraryAsync(uri);
      setGeneratedUri(uri);
    } catch (error) {
      console.warn("Failed to save generated paper cut image.", error);
      Alert.alert("保存失败", "生成图保存时出现问题。");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      {isProcessing ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 14, backgroundColor: "#f5f1e8" }}>
          <ActivityIndicator color="#dc4844" />
          <Text selectable style={{ color: "#5f4a2f", fontSize: 16, fontWeight: "700" }}>
            正在提取物体轮廓
          </Text>
        </View>
      ) : capturedPhoto && extraction ? (
        <View style={{ flex: 1 }}>
          <PaperCutResult
            artworkRef={artworkRef}
            capturedPhoto={capturedPhoto}
            extraction={extraction}
            generatedUri={generatedUri}
            isSaving={isSaving}
            onRetake={retake}
            onSave={saveGeneratedImage}
          />
        </View>
      ) : (
        <CameraCapture onCaptured={handleCaptured} />
      )}
    </>
  );
}
