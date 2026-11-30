import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Image,
    StyleSheet,
    ActivityIndicator,
    useWindowDimensions,
  } from "react-native";
  import React, { useEffect, useState } from "react";
  import AsyncStorage from "@react-native-async-storage/async-storage";
  import { useNavigation } from "@react-navigation/native";
  import {
    widthPercentageToDP as wp,
    heightPercentageToDP as hp,
  } from "react-native-responsive-screen";
  
  export default function MyRecipeScreen() {
    const navigation = useNavigation();
    const { width } = useWindowDimensions();
    const [recipes, setrecipes] = useState([]);
    const [loading, setLoading] = useState(true);

    const cardWidth =
      width >= 1024 ? "31.5%" : width >= 640 ? "48%" : "100%";
  
    const fetchrecipes = async () => {
      try {
        const storedRecipes = await AsyncStorage.getItem("customrecipes");
        if (storedRecipes) {
          setrecipes(JSON.parse(storedRecipes));
        } else {
          setrecipes([]);
        }
      } catch (error) {
        console.error("Error fetching recipes:", error);
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {
      fetchrecipes();
      const unsubscribe = navigation.addListener("focus", () => {
        fetchrecipes();
      });
      return unsubscribe;
    }, [navigation]);
  
    const handleAddrecipe = () => {
      navigation.navigate("RecipesFormScreen");
    };
  
    const handlerecipeClick = (recipe) => {
      navigation.navigate("CustomRecipesScreen", { recipe });
    };
    const deleterecipe = async (index) => {
      try {
        const updatedrecipes = [...recipes];
        updatedrecipes.splice(index, 1);
        await AsyncStorage.setItem(
          "customrecipes",
          JSON.stringify(updatedrecipes)
        );
        setrecipes(updatedrecipes);
      } catch (error) {
        console.error("Error deleting recipe:", error);
      }
    };
  
    const editrecipe = (recipe, index) => {
      navigation.navigate("RecipesFormScreen", {
        recipeToEdit: recipe,
        recipeIndex: index,
        onrecipeEdited: fetchrecipes,
      });
    };
  
    return (
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          {/* Back Button */}
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backButtonText}>{"Back"}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleAddrecipe} style={styles.addButton}>
            <Text style={styles.addButtonText}>Add New recipe</Text>
          </TouchableOpacity>
        </View>
  
        {loading ? (
          <ActivityIndicator size="large" color="#f59e0b" />
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContainer}
          >
            {recipes.length === 0 ? (
              <Text style={styles.norecipesText}>No recipes added yet.</Text>
            ) : (
              recipes.map((recipe, index) => (
                <View
                  key={index}
                  style={[styles.recipeCard, { width: cardWidth }]}
                  testID="recipeCard"
                >
                  <TouchableOpacity testID="handlerecipeBtn" onPress={() => handlerecipeClick(recipe)}>
                    {recipe.image ? (
                      <Image
                        source={{ uri: recipe.image }}
                        style={styles.recipeImage}
                        resizeMode="cover"
                      />
                    ) : null}
                    <Text style={styles.recipeTitle} numberOfLines={1}>
                      {recipe.title}
                    </Text>
                    <Text style={styles.recipeDescription} testID="recipeDescp" numberOfLines={2}>
                      {recipe.description
                        ? recipe.description.length > 50
                          ? `${recipe.description.slice(0, 50)}...`
                          : recipe.description
                        : ""}
                    </Text>
                  </TouchableOpacity>
  
                  {/* Edit and Delete Buttons */}
                  <View style={styles.actionButtonsContainer} testID="editDeleteButtons">
                    <TouchableOpacity
                      onPress={() => editrecipe(recipe, index)}
                      style={styles.editButton}
                    >
                      <Text style={styles.editButtonText}>Edit</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => deleterecipe(index)}
                      style={styles.deleteButton}
                    >
                      <Text style={styles.deleteButtonText}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        )}
      </View>
    );
  }
  
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      padding: wp(4),
      paddingTop: hp(5),
      backgroundColor: "#F9FAFB",
    },
    headerContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 10,
      marginBottom: hp(2),
    },
    backButton: {
      paddingVertical: 8,
      paddingHorizontal: 4,
    },
    backButtonText: {
      fontSize: 16,
      fontWeight: "600",
      color: "#4F75FF",
    },
    addButton: {
      backgroundColor: "#4F75FF",
      paddingVertical: 10,
      paddingHorizontal: 16,
      alignItems: "center",
      borderRadius: 6,
    },
    addButtonText: {
      color: "#fff",
      fontWeight: "600",
      fontSize: 15,
    },
    scrollContainer: {
      paddingBottom: hp(4),
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "flex-start",
      gap: 16,
    },
    norecipesText: {
      width: "100%",
      textAlign: "center",
      fontSize: 16,
      color: "#6B7280",
      marginTop: hp(5),
    },
    recipeCard: {
      backgroundColor: "#fff",
      padding: 14,
      borderRadius: 10,
      justifyContent: "space-between",
      shadowColor: "#000",
      shadowOpacity: 0.1,
      shadowRadius: 4,
      shadowOffset: { width: 0, height: 2 },
      elevation: 3, // for Android shadow
    },
    recipeImage: {
      width: "100%",
      height: hp(22),
      borderRadius: 8,
      marginBottom: 10,
      backgroundColor: "rgba(0, 0, 0, 0.05)",
    },
    recipeTitle: {
      fontSize: 17,
      fontWeight: "600",
      color: "#111827",
      marginBottom: 4,
    },
    recipeDescription: {
      fontSize: 14,
      color: "#6B7280",
      marginBottom: 12,
    },
    actionButtonsContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: 10,
      marginTop: 4,
    },
    editButton: {
      flex: 1,
      backgroundColor: "#34D399",
      paddingVertical: 10,
      borderRadius: 6,
      alignItems: "center",
    },
    editButtonText: {
      color: "#fff",
      fontWeight: "600",
      fontSize: 14,
    },
    deleteButton: {
      flex: 1,
      backgroundColor: "#EF4444",
      paddingVertical: 10,
      borderRadius: 6,
      alignItems: "center",
    },
    deleteButtonText: {
      color: "#fff",
      fontWeight: "600",
      fontSize: 14,
    },
  });
  