import { useEffect, useState, useCallback, useMemo } from "react";
import {
  Text,
  View,
  StyleSheet,
  SectionList,
  SafeAreaView,
  StatusBar,
  Alert,
} from "react-native";
import { Searchbar } from "react-native-paper";
import debounce from "lodash.debounce";
import {
  initializeDatabase,
  retrieveMenuItems,
  persistMenuItems,
  queryMenuItems,
} from "./database";
import CategoryFilters from "./components/Filters";
import { organizeByCategories, useSkipInitialEffect } from "./utils";

const MENU_API_ENDPOINT =
  "https://raw.githubusercontent.com/Meta-Mobile-Developer-PC/Working-With-Data-API/main/menu-items-by-category.json";
const MENU_CATEGORIES = ["Appetizers", "Salads", "Beverages"];

const MenuItemRow = ({ name, cost }) => (
  <View style={styles.menuItemContainer}>
    <Text style={styles.menuItemText}>{name}</Text>
    <Text style={styles.menuItemText}>${cost}</Text>
  </View>
);

export default function App() {
  const [menuSections, setMenuSections] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilters, setCategoryFilters] = useState(
    MENU_CATEGORIES.map(() => false)
  );

  const loadMenuFromAPI = async () => {
    const apiResponse = await fetch(MENU_API_ENDPOINT);
    const jsonData = await apiResponse.json();
    
    return jsonData.menu.map((menuItem) => ({
      id: menuItem.id,
      title: menuItem.title,
      price: menuItem.price,
      category: menuItem.category.title,
    }));
  };

  useEffect(() => {
    const initializeMenuData = async () => {
      try {
        await initializeDatabase();
        let storedItems = await retrieveMenuItems();

        if (storedItems.length === 0) {
          const apiMenuItems = await loadMenuFromAPI();
          persistMenuItems(apiMenuItems);
          storedItems = apiMenuItems;
        }

        const categorizedMenu = organizeByCategories(storedItems);
        setMenuSections(categorizedMenu);
      } catch (error) {
        Alert.alert(error.message);
      }
    };

    initializeMenuData();
  }, []);

  useSkipInitialEffect(() => {
    const applyFiltersAndSearch = async () => {
      const selectedCategories = MENU_CATEGORIES.filter((category, idx) => {
        const noFiltersActive = categoryFilters.every((filter) => !filter);
        return noFiltersActive ? true : categoryFilters[idx];
      });

      try {
        const filteredItems = await queryMenuItems(
          searchTerm,
          selectedCategories
        );
        const organizedData = organizeByCategories(filteredItems);
        setMenuSections(organizedData);
      } catch (error) {
        Alert.alert(error.message);
      }
    };

    applyFiltersAndSearch();
  }, [categoryFilters, searchTerm]);

  const updateSearchQuery = useCallback((searchText) => {
    setSearchTerm(searchText);
  }, []);

  const debouncedSearch = useMemo(
    () => debounce(updateSearchQuery, 500),
    [updateSearchQuery]
  );

  const onSearchTextChange = (text) => {
    setSearchInput(text);
    debouncedSearch(text);
  };

  const toggleCategoryFilter = (categoryIndex) => {
    const updatedFilters = [...categoryFilters];
    updatedFilters[categoryIndex] = !updatedFilters[categoryIndex];
    setCategoryFilters(updatedFilters);
  };

  return (
    <SafeAreaView style={styles.mainContainer}>
      <Searchbar
        placeholder="Search"
        placeholderTextColor="white"
        onChangeText={onSearchTextChange}
        value={searchInput}
        style={styles.searchContainer}
        iconColor="white"
        inputStyle={{ color: "white" }}
        elevation={0}
      />
      <CategoryFilters
        activeFilters={categoryFilters}
        onFilterToggle={toggleCategoryFilter}
        categories={MENU_CATEGORIES}
      />
      <SectionList
        style={styles.listContainer}
        sections={menuSections}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MenuItemRow name={item.title} cost={item.price} />
        )}
        renderSectionHeader={({ section: { title } }) => (
          <Text style={styles.sectionTitle}>{title}</Text>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    paddingTop: StatusBar.currentHeight,
    backgroundColor: "#495E57",
  },
  listContainer: {
    paddingHorizontal: 16,
  },
  searchContainer: {
    marginBottom: 24,
    backgroundColor: "#495E57",
    shadowRadius: 0,
    shadowOpacity: 0,
  },
  menuItemContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  sectionTitle: {
    fontSize: 24,
    paddingVertical: 8,
    color: "#FBDABB",
    backgroundColor: "#495E57",
  },
  menuItemText: {
    fontSize: 20,
    color: "white",
  },
});
