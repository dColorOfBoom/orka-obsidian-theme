---
cssclasses: [home]
---
# Home

```orka-buttons
capture: 00 Inbox/00 Inbox.md#Unsorted
Start today = orka-helper:start-today
```

> [!desk]
> > [!today] Today
> > ```dataview
> > TASK FROM "10 Today" WHERE file.day AND file.day >= date(today) - dur(6 days) AND !completed AND status != "-" AND status != ">" AND regexmatch(".*[^ ].*", text)
> > ```
>
> > [!dates] Coming up
> > ```dataview
> > TASK FROM "10 Today/Deck" WHERE !completed AND status != "-" AND status != ">" AND meta(section).subpath = "Later dates"
> > ```
>
> > [!deck] Deck
> > ```dataview
> > TASK FROM "10 Today/Deck"
> > WHERE !completed AND status != "-" AND status != ">" AND (meta(section).subpath = "This week" OR meta(section).subpath = "Next week")
> > ```
>
> > [!waiting] Waiting
> > ```dataview
> > TASK FROM "10 Today/Deck" WHERE !completed AND status != "-" AND meta(section).subpath = "Waiting"
> > ```

> [!ahead] Looking ahead
> ```dataview
> LIST WITHOUT ID link(file.path, replace(file.name, " - project", ""))
> FROM "20 Projects/Active"
> WHERE next-action
> SORT file.name asc
> ```

> [!policy] Standing policy
> One line you want to see every day.

## The rooms

> [!cols]
> > [!inbox] [[00 Inbox]]
> > Drop it here the second it appears.
>
> > [!today] [[10 Today]]
> > Daily notes and [[Deck]].
>
> > [!projects] [[20 Projects]]
> > Active, passive, stashed.

> [!cols]
> > [!self] [[30 Me]]
> > Values, habits, what you stand on.
>
> > [!people] [[40 People]]
> > Who's who.
>
> > [!shelf] [[50 Shelf]]
> > Things to look up, not to read.

> [!goto] Go to
> [[Deck]] [[Field Guide]]
