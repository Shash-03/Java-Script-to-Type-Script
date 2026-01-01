"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.App = void 0;
const react_native_1 = require("react-native");
const NewAppScreen_1 = require("react-native/Libraries/NewAppScreen");
const Header_1 = require("./src/components/Header");
const LearnReduxLinks_1 = require("./src/components/LearnReduxLinks");
const Section_1 = require("./src/components/Section");
const TypedColors_1 = require("./src/constants/TypedColors");
const Counter_1 = require("./src/features/counter/Counter");
const Quotes_1 = require("./src/features/quotes/Quotes");
const App = () => {
    const isDarkMode = (0, react_native_1.useColorScheme)() === 'dark';
    const backgroundStyle = {
        backgroundColor: isDarkMode ? TypedColors_1.TypedColors.darker : TypedColors_1.TypedColors.lighter,
    };
    return (<react_native_1.SafeAreaView style={backgroundStyle}>
      <react_native_1.StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={backgroundStyle.backgroundColor}/>
      <react_native_1.ScrollView contentInsetAdjustmentBehavior="automatic" style={backgroundStyle}>
        <Header_1.Header />
        <NewAppScreen_1.HermesBadge />
        <react_native_1.View style={{
            backgroundColor: isDarkMode ? TypedColors_1.TypedColors.black : TypedColors_1.TypedColors.white,
        }}>
          <Counter_1.Counter />
          <Quotes_1.Quotes />
          <Section_1.Section title="Step One">
            Edit <react_native_1.Text style={styles.highlight}>App.tsx</react_native_1.Text> to change this
            screen and then come back to see your edits.
          </Section_1.Section>
          <Section_1.Section title="See Your Changes">
            <NewAppScreen_1.ReloadInstructions />
          </Section_1.Section>
          <Section_1.Section title="Debug">
            <NewAppScreen_1.DebugInstructions />
          </Section_1.Section>
          <Section_1.Section title="Learn More Redux">
            Discover what to do next with Redux:
          </Section_1.Section>
          <LearnReduxLinks_1.LearnReduxLinks />
          <Section_1.Section title="Learn More React Native">
            Read the docs to discover what to do next:
          </Section_1.Section>
          <NewAppScreen_1.LearnMoreLinks />
        </react_native_1.View>
      </react_native_1.ScrollView>
    </react_native_1.SafeAreaView>);
};
exports.App = App;
const styles = react_native_1.StyleSheet.create({
    highlight: {
        fontWeight: '700',
    },
});
