def is_valid(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    open_brackets = []
    for i in range(len(s)):
        c = s[i]  # @step read
        if c not in pairs:
            open_brackets.append(c)  # @step push
            continue
        if len(open_brackets) == 0:
            return False  # @step nothing-open
        top = open_brackets[-1]  # @step compare
        if top != pairs[c]:
            return False  # @step mismatch
        open_brackets.pop()  # @step pop
    return len(open_brackets) == 0  # @step finish
