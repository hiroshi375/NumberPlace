import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { Card, Switch, Text } from "react-native-paper";

import AppButton from "../components/AppButton";
import { AUTO_MEMO_ENABLED_STORAGE_KEY } from "../constants/settings";

export default function SettingsScreen() {
    const [isAutoMemoEnabled, setIsAutoMemoEnabled] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const loadSettings = useCallback(async () => {
        try {
            const value = await AsyncStorage.getItem(
                AUTO_MEMO_ENABLED_STORAGE_KEY,
            );

            setIsAutoMemoEnabled(value === "true");
        } catch (error) {
            console.error("Load settings error:", error);
            Alert.alert("エラー", "設定の読み込みに失敗しました。");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadSettings();
    }, [loadSettings]);

    const handleChangeAutoMemo = async (value: boolean) => {
        try {
            setIsAutoMemoEnabled(value);

            await AsyncStorage.setItem(
                AUTO_MEMO_ENABLED_STORAGE_KEY,
                String(value),
            );
        } catch (error) {
            console.error("Save auto memo setting error:", error);
            Alert.alert("エラー", "自動メモ設定の保存に失敗しました。");
        }
    };

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <Text>読み込み中...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Card style={styles.card}>
                <Card.Content>
                    <Text style={styles.title}>設定</Text>

                    <View style={styles.settingRow}>
                        <View style={styles.settingTextArea}>
                            <Text style={styles.settingTitle}>自動メモ</Text>
                            <Text style={styles.settingDescription}>
                                空欄セルに、同じ行・列に入っている数字を除外した候補を自動表示します。
                            </Text>
                        </View>

                        <Switch
                            value={isAutoMemoEnabled}
                            onValueChange={handleChangeAutoMemo}
                        />
                    </View>
                </Card.Content>
            </Card>

            <AppButton mode="outlined" onPress={loadSettings}>
                設定を再読み込み
            </AppButton>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f5f7fa",
        padding: 16,
    },
    loadingContainer: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#f5f7fa",
    },
    card: {
        borderRadius: 12,
        marginBottom: 16,
    },
    title: {
        fontSize: 22,
        fontWeight: "700",
        color: "#2f4050",
        marginBottom: 16,
    },
    settingRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
    },
    settingTextArea: {
        flex: 1,
    },
    settingTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#2f4050",
        marginBottom: 4,
    },
    settingDescription: {
        fontSize: 13,
        lineHeight: 19,
        color: "#6b7280",
    },
});
