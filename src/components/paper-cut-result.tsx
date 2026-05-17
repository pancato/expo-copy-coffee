import { Image } from "expo-image";
import type { RefObject } from "react";
import { Pressable, Text, View } from "react-native";
import Svg, { ClipPath, Defs, G, Image as SvgImage, Path, Rect } from "react-native-svg";

import type { CapturedPhoto, SubjectExtraction } from "@/types/subject";

type PaperCutResultProps = {
  artworkRef: RefObject<View | null>;
  capturedPhoto: CapturedPhoto;
  extraction: SubjectExtraction;
  generatedUri?: string;
  isSaving?: boolean;
  onRetake: () => void;
  onSave: () => void;
};

export function PaperCutResult({
  artworkRef,
  capturedPhoto,
  extraction,
  generatedUri,
  isSaving = false,
  onRetake,
  onSave,
}: PaperCutResultProps) {
  const sourceUri = extraction.objectUri ?? capturedPhoto.uri;
  const aspectRatio = extraction.width / extraction.height;
  const isLocalFallback = extraction.source === "local";

  return (
    <View style={{ flex: 1, backgroundColor: "#f5f1e8" }}>
      <View
        style={{
          flex: 1,
          paddingHorizontal: 18,
          paddingTop: 18,
          paddingBottom: 22,
          justifyContent: "center",
          gap: 18,
        }}
      >
        <View
          style={{
            alignSelf: "center",
            width: "100%",
            maxWidth: 430,
            aspectRatio,
            borderRadius: 8,
            overflow: "hidden",
            backgroundColor: "#d9e7dd",
            boxShadow: "0 18px 44px rgba(15, 23, 42, 0.18)",
          }}
        >
          <View
            ref={artworkRef}
            collapsable={false}
            style={{
              flex: 1,
              backgroundColor: "#f5f1e8",
            }}
          >
            <Svg width="100%" height="100%" viewBox={`0 0 ${extraction.width} ${extraction.height}`}>
              <Defs>
                <ClipPath id="subject-clip">
                  <Path d={extraction.outlinePath} />
                </ClipPath>
              </Defs>

              <Rect width={extraction.width} height={extraction.height} fill="#e5dac6" />
              <Path
                d={extraction.outlinePath}
                fill="#c8bca8"
                opacity={0.7}
                transform="translate(22 28)"
              />
              <Path d={extraction.outlinePath} fill="#fffaf0" stroke="#f8ecd8" strokeWidth={38} />
              <Path d={extraction.outlinePath} fill="#f2564f" stroke="#f2564f" strokeWidth={22} />
              <Path d={extraction.outlinePath} fill="#fffaf0" stroke="#ffffff" strokeWidth={12} />
              <G clipPath="url(#subject-clip)">
                <SvgImage
                  href={{ uri: sourceUri }}
                  width={extraction.width}
                  height={extraction.height}
                  preserveAspectRatio="xMidYMid slice"
                />
              </G>
              <Path
                d={extraction.outlinePath}
                fill="none"
                stroke="#fef3c7"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={7}
              />
            </Svg>
          </View>
        </View>

        <View style={{ gap: 10 }}>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Pressable
              onPress={onRetake}
              style={({ pressed }) => ({
                flex: 1,
                borderRadius: 14,
                borderWidth: 1,
                borderColor: "#c9b99c",
                backgroundColor: pressed ? "#eadfce" : "#fffaf0",
                paddingVertical: 14,
                alignItems: "center",
              })}
            >
              <Text style={{ color: "#5f4a2f", fontSize: 16, fontWeight: "700" }}>重拍</Text>
            </Pressable>
            <Pressable
              disabled={isSaving}
              onPress={onSave}
              style={({ pressed }) => ({
                flex: 1,
                borderRadius: 14,
                backgroundColor: pressed ? "#b93a37" : "#dc4844",
                opacity: isSaving ? 0.65 : 1,
                paddingVertical: 14,
                alignItems: "center",
              })}
            >
              <Text style={{ color: "#fffaf0", fontSize: 16, fontWeight: "800" }}>
                {isSaving ? "保存中" : "保存图片"}
              </Text>
            </Pressable>
          </View>

          {generatedUri ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Image source={{ uri: generatedUri }} style={{ height: 42, width: 42, borderRadius: 6 }} contentFit="cover" />
              <Text selectable style={{ flex: 1, color: "#7c6749", fontSize: 13, lineHeight: 18 }}>
                已生成并保存到相册。
              </Text>
            </View>
          ) : null}

          {isLocalFallback ? (
            <Text selectable style={{ color: "#8a6a3f", fontSize: 12, lineHeight: 17 }}>
              当前使用本地轮廓预览；配置 EXPO_PUBLIC_SEGMENTATION_ENDPOINT 后会使用真实物体分割轮廓。
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}
