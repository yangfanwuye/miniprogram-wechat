const config = {
  projectName: 'dsa-miniprogram',
  designWidth: 750,
  framework: 'react',
  compiler: { type: 'webpack5' }
};
export default function (merge) {
  return merge({}, config, require('./prod.ts'));
};
