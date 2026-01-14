import * as SQLite from "expo-sqlite";

const database = SQLite.openDatabase("little_lemon");

export async function initializeDatabase() {
  return new Promise((resolve, reject) => {
    database.transaction(
      (transaction) => {
        transaction.executeSql(
          "create table if not exists menuitems (id integer primary key not null, uuid text, title text, price text, category text);"
        );
      },
      reject,
      resolve
    );
  });
}

export async function retrieveMenuItems() {
  return new Promise((resolve) => {
    database.transaction((transaction) => {
      transaction.executeSql(
        "select * from menuitems",
        [],
        (_, result) => {
          resolve(result.rows._array);
        }
      );
    });
  });
}

export function persistMenuItems(items) {
  database.transaction((transaction) => {
    const valuesString = items
      .map(
        (item) =>
          `(${item.id}, '${item.id}', '${item.title}', '${item.price}', '${item.category}')`
      )
      .join(", ");

    transaction.executeSql(
      `insert into menuitems (id, uuid, title, price, category) values ${valuesString}`
    );
  });
}

export async function queryMenuItems(searchText, selectedCategories) {
  return new Promise((resolve, reject) => {
    database.transaction((transaction) => {
      let queryStatement = "select * from menuitems where title like ?";
      let queryParameters = [`%${searchText}%`];

      if (selectedCategories.length > 0) {
        const categoryPlaceholders = new Array(selectedCategories.length)
          .fill("?")
          .join(",");
        queryStatement += ` and category in (${categoryPlaceholders})`;
        queryParameters = queryParameters.concat(selectedCategories);
      }

      transaction.executeSql(
        queryStatement,
        queryParameters,
        (_, result) => {
          resolve(result.rows._array);
        },
        (error) => {
          reject(error);
        }
      );
    });
  });
}
