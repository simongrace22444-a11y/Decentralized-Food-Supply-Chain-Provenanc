# 🍎 Decentralized Food Supply Chain Provenance

Welcome to a groundbreaking Web3 solution for food supply chain transparency! Built on the Stacks blockchain using Clarity smart contracts, this project tracks food items from origin to consumer, ensuring authenticity, safety, and real-time spoilage alerts via IoT-blockchain integration.

## ✨ Features

- 🌱 **Traceable Provenance**: Record every step of a food item’s journey (e.g., farm, processor, distributor, retailer).
- 🚨 **Real-Time Spoilage Alerts**: IoT sensors detect and report spoilage conditions (e.g., temperature, humidity).
- 🔍 **Consumer Verification**: Consumers can verify food authenticity and safety via a product ID.
- 📜 **Immutable Records**: All data is stored on-chain for transparency and trust.
- 🔄 **Efficient Recalls**: Quickly identify and isolate affected batches during contamination events.
- 🛡️ **Access Control**: Role-based permissions for producers, distributors, and regulators.

## 🛠 How It Works

### For Producers/Farmers
- Register a new food batch with a unique product ID, origin details, and initial conditions (e.g., harvest date, location).
- Use IoT devices to log environmental data (temperature, humidity) during storage and transport.
- Call the `register-batch` contract to record batch details on-chain.

### For Distributors/Retailers
- Update batch status (e.g., received, shipped) using the `update-batch-status` contract.
- IoT devices automatically trigger spoilage alerts via the `report-spoilage` contract if conditions exceed safe thresholds.

### For Consumers
- Scan a product ID to call `verify-product` and view the full supply chain history, including origin, handling, and spoilage status.

### For Regulators
- Use the `audit-batch` contract to access batch data for compliance checks.
- Trigger recalls using the `initiate-recall` contract to flag affected products.

### IoT Integration
- IoT sensors push real-time data (e.g., temperature, humidity) to the `log-sensor-data` contract.
- Alerts are generated if conditions violate predefined thresholds, ensuring proactive spoilage prevention.


## 🌟 Benefits
- **Transparency**: Consumers trust the food’s origin and handling.
- **Safety**: Real-time spoilage alerts prevent health risks.
- **Efficiency**: Streamlined recalls reduce waste and protect consumers.
- **Sustainability**: Accurate tracking minimizes food fraud and waste.
