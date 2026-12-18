const path = require('path');
module.exports = {
  entry: './src/main.jsx',
  output: { path: path.resolve(__dirname, 'dist'), filename: 'bundle.js', publicPath: '/' },
  module: { rules: [
    { test: /\.jsx?$/, exclude: /node_modules/, use: { loader: 'babel-loader', options: { presets: [['@babel/preset-react', { runtime: 'automatic' }]] } } },
    { test: /\.css$/, use: ['style-loader', 'css-loader'] },
    { test: /\.(woff2?|ttf)$/, type: 'asset/resource' }
  ] },
  resolve: { extensions: ['.js', '.jsx'] },
  devServer: { host: '127.0.0.1', port: 3000, static: { directory: __dirname }, devMiddleware: { publicPath: '/' }, historyApiFallback: true },
  performance: { hints: false }
};
