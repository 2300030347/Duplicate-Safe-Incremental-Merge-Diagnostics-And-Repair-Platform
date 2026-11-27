# Kaggle Product Merge Dataset

Source: [Amazon Products Dataset 2023 (1.4M Products)](https://www.kaggle.com/datasets/asaniczka/amazon-products-dataset-2023-1-4m-products) by asaniczka. The dataset is published under the ODC Attribution License (ODC-By); retain attribution when redistributing it.

The upload-ready files are generated from the source archive:

- `amazon_old.csv`: 60,000 baseline product records.
- `amazon_new.csv`: 65,300 incoming records with 55,000 unchanged products, 5,000 updated products, 5,000 new products, 100 repeated ASINs (50 high-confidence repair cases and 50 lower-confidence quarantine cases), 100 same-title/category entity candidates with synthetic IDs, and 100 records with missing ASINs.

To regenerate the pair from `amazon_us_source.zip`, run from the workspace root:

```powershell
python datasets/kaggle/prepare_snapshots.py
```

In the website, open **Upload & Process**, select `amazon_old.csv` as the old dataset and `amazon_new.csv` as the new dataset, then run the merge. The backend infers the shared `asin` key and matching columns from the CSV headers.