import {View, Text, StyleSheet,} from "react-native"

export default function Student(props: { name: string, age: number }) {
    return (
        <View>
            <Text>{props.name}</Text>
            <Text>{props.age}</Text>
          
        </View>
    )
}