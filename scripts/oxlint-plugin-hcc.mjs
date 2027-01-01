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
            "미리 불러오기에는 '.catch(noop)'을 붙이세요. 'noop'은 '@tanstack/react-query'에서 가져옵니다. .claude/rules/api-usage.md 참고.",
        });
      }
    },
  }),
};

/** 한 함수에서 `useSuspenseQuery`를 이어 부르면 앞 응답이 온 뒤에 다음 요청이 나간다. */
const noSerialSuspense = {
  create: (context) => {
    const counts = [];
    const enter = () => {
      counts.push(0);
    };
    const exit = () => {
      counts.pop();
    };

    return {
      FunctionDeclaration: enter,
      'FunctionDeclaration:exit': exit,
      FunctionExpression: enter,
      'FunctionExpression:exit': exit,
      ArrowFunctionExpression: enter,
      'ArrowFunctionExpression:exit': exit,
      CallExpression(node) {
        if (node.callee.name !== 'useSuspenseQuery' || counts.length === 0) return;

        counts[counts.length - 1] += 1;
        if (counts[counts.length - 1] === 2) {
          context.report({
            node,
            message:
              "'useSuspenseQuery'를 이어 부르면 차례로 요청합니다. 'useSuspenseQueries'로 묶으세요. 앞 응답이 있어야 다음 요청을 만들 수 있으면 이유를 적고 이 줄만 끄세요. .claude/rules/async-ui.md 참고.",
          });
        }
      },
    };
  },
};

/** 정의를 펼친 뒤 `onSuccess`를 다시 쓰면 정의에 있는 무효화가 오류 없이 사라진다. */
const noOnSuccessOverride = {
  create: (context) => ({
    CallExpression({ callee, arguments: [options] }) {
      if (callee.name !== 'useMutation' || options?.type !== 'ObjectExpression') return;

      const spreadAt = options.properties.findIndex(({ type }) => type === 'SpreadElement');
      const override = options.properties.find(
        ({ key }, index) => spreadAt !== -1 && index > spreadAt && key?.name === 'onSuccess',
      );

      if (override) {
        context.report({
          node: override,
          message:
            "정의의 'onSuccess'를 덮어써 무효화가 사라집니다. 화면 동작은 'mutate(payload, { onSuccess })'로 넘기세요. .claude/rules/api-usage.md 참고.",
        });
      }
    },
  }),
};

/** `fallback`이 없으면 기다리는 동안 빈 화면이 된다. 비워 두려면 `fallback={null}`로 의도를 드러낸다. */
const suspenseFallback = {
  create: (context) => ({
    JSXOpeningElement(node) {
      if (node.name.name !== 'Suspense') return;
      if (node.attributes.some(({ name }) => name?.name === 'fallback')) return;

      context.report({
        node,
        message:
          "'Suspense'에 'fallback'을 주세요. 보여 줄 자리가 없는 것만 'fallback={null}'로 둡니다. .claude/rules/async-ui.md 참고.",
      });
    },
  }),
};

const SPORT_NAMES = new Set(['SOCCER', 'BASKETBALL', 'soccer', 'basketball']);
const EQUALITY_OPERATORS = new Set(['===', '!==', '==', '!=']);

/** 종목을 비교하면 새 종목이 조용히 다른 종목으로 처리된다. `Record` 설정은 누락을 컴파일 오류로 알려 준다. */
const noSportComparison = {
  create: (context) => {
    const report = (node) =>
      context.report({
        node,
        message:
          "종목 이름을 비교하지 말고 'SPORTS[sport]'나 '<대상>_BY_SPORT[sport]' 설정에서 꺼내 쓰세요. .claude/rules/sport.md 참고.",
      });

    return {
      BinaryExpression(node) {
        if (!EQUALITY_OPERATORS.has(node.operator)) return;
        if ([node.left, node.right].some(({ value }) => SPORT_NAMES.has(value))) report(node);
      },
      SwitchCase(node) {
        if (SPORT_NAMES.has(node.test?.value)) report(node);
      },
    };
  },
};

export default {
  meta: { name: 'hcc' },
  rules: {
    'prefetch-catch': prefetchCatch,
    'no-serial-suspense': noSerialSuspense,
    'no-on-success-override': noOnSuccessOverride,
    'suspense-fallback': suspenseFallback,
    'no-sport-comparison': noSportComparison,
  },
};
