const QUERY_METHODS = new Set(['query', 'infiniteQuery']);

/** 결과를 쓰지 않는 `queryClient.query(...)`는 미리 불러오기이므로 `.catch(noop)`을 요구한다. */
const prefetchCatch = {
  create: (context) => ({
    ExpressionStatement({ expression }) {
      const isAwaitOrVoid =
        expression.type === 'AwaitExpression' ||
        (expression.type === 'UnaryExpression' && expression.operator === 'void');
      const call = isAwaitOrVoid ? expression.argument : expression;

      if (
        call.type === 'CallExpression' &&
        call.callee.type === 'MemberExpression' &&
        QUERY_METHODS.has(call.callee.property.name)
      ) {
        context.report({
          node: call,
          message:
            "미리 불러오기에는 '.catch(noop)'을 붙이세요. 'noop'은 '@tanstack/react-query'에서 가져옵니다. docs/API.md 참고.",
        });
      }
    },
  }),
};

export default { meta: { name: 'hcc' }, rules: { 'prefetch-catch': prefetchCatch } };
