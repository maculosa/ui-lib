---
name: Register
desc: Register is a set of registration page blocks covering simple, background, card, slot and two-column layouts with validation, terms confirmation and async submit feedback.
---

<route lang="yaml">
meta:
  layout: default
</route>

# Register Blocks

Register Blocks provide five runnable registration page examples that mirror the Login Blocks layouts. Each example includes full form validation, terms confirmation, a simulated async submit, and success and error toast feedback.

## When to use

- When you need to build a registration or team sign-up page quickly
- When you need form validation, terms confirmation and submit feedback
- When the registration page should share the same brand visuals and layout language as the login page

## Quick start

<Demo title="Simple registration page" url="/examples/blocks/register/simple-register" :raw="SimpleRegisterRaw">
    <SimpleRegister />
</Demo>

<Demo title="Registration page with background" url="/examples/blocks/register/simple-bg-register" :raw="SimpleBgRegisterRaw">
    <SimpleBgRegister />
</Demo>

<Demo title="Card registration page" url="/examples/blocks/register/card-register" :raw="CardRegisterRaw">
    <CardRegister />
</Demo>

<Demo title="Custom form slot" url="/examples/blocks/register/slot-register" :raw="SlotRegisterRaw">
    <SlotRegister />
</Demo>

<Demo title="Two-column registration page" url="/examples/blocks/register/two-column-register" :raw="TwoColumnRegisterRaw">
    <TwoColumnRegister />
</Demo>

## Interaction notes

- Name, email, password, password confirmation and the terms checkbox are all validated, with inline errors before submit
- Submit uses a 900 ms simulated async request; the button enters a loading state and success renders a result view plus a toast
- Use `error@banmao.cc` as the email to simulate a server failure and see the error toast
- Links such as Terms of Service, Privacy Policy and Sign in are intercepted with a demo notice, so there are no dead links

## Implementation notes

The examples are composed in the playground from Naive UI and shared layout components, reusing the site theme and responsive rules without adding new public APIs to `@banmao/blocks`. To integrate into an application, reference the validation, submit state and layout structure in the examples directly.
