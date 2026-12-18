const express = require("express");
const mysql = require("mysql2");

const app = express();
const port = 3000;
app.use(express.json());

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  database: "storedb",
});

db.connect((err) => {
  if (err) {
    console.log("Error connecting to Database", err);
  } else {
    console.log(`Database is Connected`);
  }
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

app.post("/products", (req, res) => {
  const { ProductName, Price, Stock, SupplierID } = req.body;

  const sqlInsert = `INSERT INTO products (ProductName, Price, Stock, SupplierID)
              VALUES(?, ?, ?, ?)`;

  db.execute(
    sqlInsert,
    [ProductName, Price, Stock, SupplierID],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: "Product is not added!", err });
      }

      res.status(201).json({
        message: "Product Created Succesfully",
        ProductID: result.insertId,
      });
    },
  );
});

app.get("/retr", (req, res) => {
  const sqlRetreive = `SELECT * FROM products`;

  db.execute(sqlRetreive, (err, result) => {
    if (err) {
      return res.status(500).json({ message: `Cannot Retreive Data`, err });
    }
    res.status(200).json({
      message: `Data Retreived`,
      data: result,
    });
  });
});

app.get("/retr/:id", (req, res) => {
  const ProductId = req.params.id;

  const sqlRetrID = `SELECT * FROM products WHERE ProductID = ? `;
  db.execute(sqlRetrID, [ProductId], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "cannot retreive product",
        err,
      });
    }
    if (result.length === 0) {
      return res.status(404).json({
        message: "product not found",
      });
    }

    res.status(200).json(result[0]);
  });
});

app.put("/retr/:id", (req, res) => {
  const { ProductName, Price, Stock, SupplierID } = req.body;
  const id = req.params.id;

  const sqlUpdate = `UPDATE products
                 SET ProductName = ?, Price = ?, Stock = ?, SupplierID = ?
                 WHERE ProductID = ?`;

  db.execute(
    sqlUpdate,
    [ProductName, Price, Stock, SupplierID, id],
    (err, result) => {
      if (err) {
        res.status(500).json({
          err,
        });
      }

      if (result.affectedrows === 0) {
        res.status(404).json({
          message: "Product not found",
          err,
        });
      }

      res.status(200).json({
        message: "Product Updated Succesfully",
      });
    },
  );
});

app.delete("/retr/:id", (req, res) => {
  const id = req.params.id;

  const sqlDelete = `DELETE FROM products WHERE ProductID = ?`;

  db.execute(sqlDelete, [id], (err, result) => {
    if (err) {
      res.status(500).json({
        err,
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Product not found",
        err,
      });
    }

    res.status(200).json({
      message: "Product Deleted Succesfully",
    });
  });
});

app.post("/suppliers", (req, res) => {
  const { SupplierName, Phone, Address } = req.body;

  const sql = `INSERT INTO suppliers (SupplierName, Phone, Address) VALUES (?, ?, ?)`;

  db.execute(sql, [SupplierName, Phone, Address], (err, result) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Cannot Create Supplier", error: err.message });
    }

    res
      .status(201)
      .json({ message: "Supplier Created", SupplierID: result.insertId });
  });
});

app.get("/suppliers", (req, res) => {
  const sql = `SELECT * FROM suppliers`;

  db.execute(sql, (err, result) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Cannot Retrieve Suppliers", error: err.message });
    }

    res.status(200).json(result);
  });
});

app.put("/suppliers/:id", (req, res) => {
  const { SupplierName, Phone, Address } = req.body;
  const id = req.params.id;

  const sql = `UPDATE suppliers SET SupplierName = ?, Phone = ?, Address = ? WHERE SupplierID = ?`;

  db.execute(sql, [SupplierName, Phone, Address, id], (err, result) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Cannot Update Supplier", error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Supplier Not Found" });
    }

    res.status(200).json({ message: "Supplier Updated Successfully" });
  });
});

app.delete("/suppliers/:id", (req, res) => {
  const id = req.params.id;

  const sql = `DELETE FROM suppliers WHERE SupplierID = ?`;

  db.execute(sql, [id], (err, result) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Cannot Delete Supplier", error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Supplier Not Found" });
    }

    res.status(200).json({ message: "Supplier Deleted Successfully" });
  });
});

app.post("/sales", (req, res) => {
  const { ProductID, Quantity, SaleDate, TotalAmount } = req.body;

  const sql = `INSERT INTO sales (ProductID, Quantity, SaleDate, TotalAmount) VALUES (?, ?, ?, ?)`;

  db.execute(
    sql,
    [ProductID, Quantity, SaleDate, TotalAmount],
    (err, result) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "Cannot Record Sale", error: err.message });
      }

      res.status(201).json({
        message: "Sale Recorded Successfully",
        SaleID: result.insertId,
      });
    },
  );
});

app.get("/sales", (req, res) => {
  const sql = `SELECT * FROM sales`;

  db.execute(sql, (err, result) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Cannot Retrieve Sales", error: err.message });
    }

    res.status(200).json(result);
  });
});

app.get("/sales/:ProductID", (req, res) => {
  const ProductID = req.params.ProductID;

  const sql = `SELECT * FROM sales WHERE ProductID = ?`;

  db.execute(sql, [ProductID], (err, result) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Cannot Retrieve Sales", error: err.message });
    }

    res.status(200).json(result);
  });
});

app.put("/add-category", (req, res) => {
  const sqladd = `ALTER TABLE products ADD Category VARCHAR(100)`;

  db.execute(sqladd, (err, result) => {
    if (err) {
      res.status(500).json({ err });
    }

    res.status(200).json({
      message: "categry added succesfully",
    });
  });
});

app.delete("/delete-category", (req, res) => {
  const sqladd = `ALTER TABLE products DROP COLUMN Category`;

  db.execute(sqladd, (err, result) => {
    if (err) {
      res.status(500).json({ err });
    }

    res.status(200).json({
      message: "categry deleted succesfully",
    });
  });
});

app.put("/change-contact", (req, res) => {
  const sql = `ALTER TABLE suppliers MODIFY ContactNumber VARCHAR(15)`;

  db.execute(sql, (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.status(200).json({ message: "ContactNumber Changed Successfully" });
  });
});

app.put("/productname-not-null", (req, res) => {
  const sql = `ALTER TABLE products MODIFY ProductName VARCHAR(100) NOT NULL`;

  db.execute(sql, (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.status(200).json({ message: "NOT NULL Constraint Added Successfully" });
  });
});

app.put("/update-bread", (req, res) => {
  const sql = `UPDATE products SET Price = 25.00 WHERE ProductName = 'Bread'`;

  db.execute(sql, (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Bread Not Found" });
    }

    res.status(200).json({ message: "Bread Price Updated Successfully" });
  });
});

app.delete("/delete-eggs", (req, res) => {
  const sql = `DELETE FROM products WHERE ProductName = 'Eggs'`;

  db.execute(sql, (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Eggs Not Found" });
    }

    res.status(200).json({ message: "Eggs Deleted Successfully" });
  });
});

app.get("/total-sales", (req, res) => {
  const sql = `
        SELECT 
            p.ProductID,
            p.ProductName,
            COALESCE(SUM(s.Quantity), 0) AS TotalQuantitySold
        FROM products p
        LEFT JOIN sales s ON p.ProductID = s.ProductID
        GROUP BY p.ProductID, p.ProductName
    `;

  db.execute(sql, (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.status(200).json(result);
  });
});

app.get("/highest-stock", (req, res) => {
  const sql = `
        SELECT * FROM products
        ORDER BY Stock DESC
        LIMIT 1
    `;

  db.execute(sql, (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.status(200).json(result);
  });
});

app.get("/suppliers-start-f", (req, res) => {
  const sql = `SELECT * FROM suppliers WHERE SupplierName LIKE 'F%'`;

  db.execute(sql, (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.status(200).json(result);
  });
});

app.get("/unsold-products", (req, res) => {
  const sql = `
        SELECT p.*
        FROM products p
        LEFT JOIN sales s ON p.ProductID = s.ProductID
        WHERE s.ProductID IS NULL
    `;

  db.execute(sql, (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.status(200).json(result);
  });
});

app.get("/sales-report", (req, res) => {
  const sql = `
        SELECT
            p.ProductName,
            s.Quantity,
            s.SaleDate
        FROM sales s
        INNER JOIN products p
        ON s.ProductID = p.ProductID
    `;

  db.execute(sql, (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.status(200).json(result);
  });
});
