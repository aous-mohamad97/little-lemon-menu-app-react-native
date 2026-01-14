import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';

const CategoryFilters = ({ onFilterToggle, activeFilters, categories }) => {
  return (
    <View style={styles.container}>
      {categories.map((categoryName, index) => (
        <TouchableOpacity
          key={index}
          onPress={() => onFilterToggle(index)}
          style={[
            styles.filterButton,
            {
              flex: 1 / categories.length,
              backgroundColor: activeFilters[index] ? '#EE9972' : '#495E57',
            },
          ]}>
          <View>
            <Text
              style={[
                styles.filterText,
                { color: activeFilters[index] ? 'black' : 'white' },
              ]}>
              {categoryName}
            </Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'green',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  filterButton: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderColor: 'white',
  },
  filterText: {
    // Text color is set dynamically in the component
  },
});

export default CategoryFilters;
