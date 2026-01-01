"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Counter = void 0;
const react_1 = require("react");
const react_native_1 = require("react-native");
const hooks_1 = require("../../app/hooks");
const AsyncButton_1 = require("../../components/AsyncButton");
const TypedColors_1 = require("../../constants/TypedColors");
const counterSlice_1 = require("./counterSlice");
const Counter = () => {
    const isDarkMode = (0, react_native_1.useColorScheme)() === 'dark';
    const textStyle = {
        color: isDarkMode ? TypedColors_1.TypedColors.light : TypedColors_1.TypedColors.dark,
    };
    const dispatch = (0, hooks_1.useAppDispatch)();
    const count = (0, hooks_1.useAppSelector)(counterSlice_1.selectCount);
    const status = (0, hooks_1.useAppSelector)(counterSlice_1.selectStatus);
    const [incrementAmount, setIncrementAmount] = (0, react_1.useState)('2');
    const incrementValue = Number(incrementAmount) || 0;
    return (<react_native_1.View>
      <react_native_1.View style={styles.row}>
        <react_native_1.TouchableOpacity style={styles.button} aria-label="Decrement value" onPress={() => dispatch((0, counterSlice_1.decrement)())}>
          <react_native_1.Text style={styles.buttonText}>-</react_native_1.Text>
        </react_native_1.TouchableOpacity>
        <react_native_1.Text aria-label="Count" style={[styles.value, textStyle]}>
          {count}
        </react_native_1.Text>
        <react_native_1.TouchableOpacity style={styles.button} aria-label="Increment value" onPress={() => dispatch((0, counterSlice_1.increment)())}>
          <react_native_1.Text style={styles.buttonText}>+</react_native_1.Text>
        </react_native_1.TouchableOpacity>
      </react_native_1.View>
      <react_native_1.View style={styles.row}>
        <react_native_1.TextInput aria-label="Set increment amount" style={[styles.textbox, textStyle]} value={incrementAmount} keyboardType="numeric" onChangeText={setIncrementAmount}/>
        <react_native_1.View>
          <react_native_1.TouchableOpacity style={styles.button} onPress={() => dispatch((0, counterSlice_1.incrementByAmount)(incrementValue))}>
            <react_native_1.Text style={styles.buttonText}>Add Amount</react_native_1.Text>
          </react_native_1.TouchableOpacity>
          <AsyncButton_1.AsyncButton aria-label="Async Button" style={styles.button} disabled={status !== 'idle'} onPress={() => {
            void dispatch((0, counterSlice_1.incrementAsync)(incrementValue));
        }}>
            <react_native_1.Text style={styles.buttonText}>Add Async</react_native_1.Text>
          </AsyncButton_1.AsyncButton>
          <react_native_1.TouchableOpacity style={styles.button} onPress={() => {
            dispatch((0, counterSlice_1.incrementIfOdd)(incrementValue));
        }}>
            <react_native_1.Text style={styles.buttonText}>Add If Odd</react_native_1.Text>
          </react_native_1.TouchableOpacity>
        </react_native_1.View>
      </react_native_1.View>
    </react_native_1.View>);
};
exports.Counter = Counter;
const styles = react_native_1.StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap',
    },
    value: {
        fontSize: 78,
        paddingHorizontal: 16,
        marginTop: 2,
    },
    button: {
        backgroundColor: 'rgba(112, 76, 182, 0.1)',
        borderRadius: 2,
        paddingLeft: 12,
        paddingRight: 12,
        paddingBottom: 4,
        margin: 2,
    },
    buttonText: {
        color: 'rgb(112, 76, 182)',
        fontSize: 32,
        textAlign: 'center',
    },
    textbox: {
        fontSize: 48,
        padding: 2,
        width: 64,
        textAlign: 'center',
        marginRight: 8,
        borderWidth: 1,
        justifyContent: 'center',
    },
});
