import {View, Text, StyleSheet} from "react-native"

export default function Developer(props: { name: string, role: string }) {
    return (
        <View>
            <Text>{props.name}</Text>
            <Text>{props.role}</Text>
        </View>
    )
}