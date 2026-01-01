"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Main = void 0;
const expo_status_bar_1 = require("expo-status-bar");
const react_native_1 = require("react-native");
const Header_1 = require("./components/Header");
const LearnReduxLinks_1 = require("./components/LearnReduxLinks");
const Section_1 = require("./components/Section");
const Colors_1 = require("./constants/Colors");
const Counter_1 = require("./features/counter/Counter");
const Quotes_1 = require("./features/quotes/Quotes");
const ReloadInstructions = react_native_1.Platform.select({
    ios: () => (<react_native_1.Text>
      Press <react_native_1.Text style={styles.highlight}>Cmd + R</react_native_1.Text> in the simulator to
      reload your app's code.
    </react_native_1.Text>),
    default: () => (<react_native_1.Text>
      Double tap <react_native_1.Text style={styles.highlight}>R</react_native_1.Text> on your keyboard to
      reload your app's code.
    </react_native_1.Text>),
});
const DebugInstructions = react_native_1.Platform.select({
    ios: () => (<react_native_1.Text>
      Press <react_native_1.Text style={styles.highlight}>Cmd + D</react_native_1.Text> in the simulator or{' '}
      <react_native_1.Text style={styles.highlight}>Shake</react_native_1.Text> your device to open the Dev
      Menu.
    </react_native_1.Text>),
    default: () => (<react_native_1.Text>
      Press <react_native_1.Text style={styles.highlight}>Cmd or Ctrl + M</react_native_1.Text> or{' '}
      <react_native_1.Text style={styles.highlight}>Shake</react_native_1.Text> your device to open the Dev
      Menu.
    </react_native_1.Text>),
});
const Main = () => {
    const isDarkMode = (0, react_native_1.useColorScheme)() === 'dark';
    const backgroundStyle = {
        backgroundColor: isDarkMode ? Colors_1.Colors.darker : Colors_1.Colors.lighter,
    };
    return (<react_native_1.SafeAreaView style={[backgroundStyle, styles.safeAreaView]}>
      <expo_status_bar_1.StatusBar style={isDarkMode ? 'light' : 'dark'} backgroundColor={backgroundStyle.backgroundColor}/>
      <react_native_1.ScrollView contentInsetAdjustmentBehavior="automatic" style={backgroundStyle}>
        <Header_1.Header />
        <react_native_1.View style={{
            backgroundColor: isDarkMode ? Colors_1.Colors.black : Colors_1.Colors.white,
        }}>
          <Counter_1.Counter />
          <Quotes_1.Quotes />
          <Section_1.Section title="Step One">
            Edit <react_native_1.Text style={styles.highlight}>App.tsx</react_native_1.Text> to change this
            screen and then come back to see your edits.
          </Section_1.Section>
          <Section_1.Section title="See Your Changes">
            <ReloadInstructions />
          </Section_1.Section>
          <Section_1.Section title="Debug">
            <DebugInstructions />
          </Section_1.Section>
          <Section_1.Section title="Learn More Redux">
            Discover what to do next with Redux:
          </Section_1.Section>
          <LearnReduxLinks_1.LearnReduxLinks />
          <Section_1.Section title="Learn More React Native">
            Read the docs to discover what to do next:
          </Section_1.Section>
          <LearnReduxLinks_1.LearnMoreLinks />
        </react_native_1.View>
      </react_native_1.ScrollView>
    </react_native_1.SafeAreaView>);
};
exports.Main = Main;
const styles = react_native_1.StyleSheet.create({
    highlight: {
        fontWeight: '700',
    },
    safeAreaView: {
        flex: 1,
    },
});
