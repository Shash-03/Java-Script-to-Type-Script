"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AsyncButton = void 0;
const react_native_1 = require("react-native");
const AsyncButton = ({ onPress, style, children, ...restProps }) => {
    const progress = (0, react_native_1.useAnimatedValue)(0);
    const opacity = (0, react_native_1.useAnimatedValue)(1);
    const _onPress = (e) => {
        progress.setValue(0);
        opacity.setValue(1);
        onPress?.(e);
        react_native_1.Animated.timing(progress, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: false,
        }).start(({ finished }) => {
            if (!finished) {
                return;
            }
            react_native_1.Animated.timing(opacity, {
                toValue: 0,
                duration: 200,
                useNativeDriver: false,
            }).start();
        });
    };
    const progressInterpolate = progress.interpolate({
        inputRange: [0, 1],
        outputRange: ['0%', '100%'],
        extrapolate: 'clamp',
    });
    const progressStyle = {
        width: progressInterpolate,
        opacity,
    };
    return (<react_native_1.Pressable style={style} onPress={_onPress} {...restProps}>
      <react_native_1.View style={react_native_1.StyleSheet.absoluteFill}>
        <react_native_1.Animated.View style={[styles.progress, progressStyle]}/>
      </react_native_1.View>
      {children}
    </react_native_1.Pressable>);
};
exports.AsyncButton = AsyncButton;
const styles = react_native_1.StyleSheet.create({
    progress: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        backgroundColor: 'rgba(112,76,182, 0.15)',
    },
});
