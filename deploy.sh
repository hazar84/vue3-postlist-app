echo "Building the project..."
npm run build

echo "Deploying to GitHub Pages..."
npx gh-pages -d dist

echo "Deployment completed!"