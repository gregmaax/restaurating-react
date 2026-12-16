# Restaurant Curation

This context describes how a User privately organizes Restaurants into Categories.

## Language

**User**:
A person who owns private Categories and the Restaurants within them.
_Avoid_: Account, member

**Category**:
A private grouping owned by exactly one User and the lifecycle owner of its Restaurants. Its name is unique among that User's Categories without regard to casing, accents, or insignificant whitespace.
_Avoid_: Tag, label

**Restaurant**:
A venue whose User ownership is derived from its Category. It belongs to exactly one Category at a time, may move only between Categories owned by the same User, and may share its name with other Restaurants.
_Avoid_: Place, establishment

**Unassigned Category**:
A Category created lazily for one User when a Restaurant is added without a Category choice or a non-empty Category is deleted. Each User has at most one; it is displayed as `Sans catégorie`, and its Restaurants may move in or out, but it cannot be renamed or deleted.
_Avoid_: Uncategorized, orphaned Restaurants

**Visit**:
A private record of one meal at a Restaurant with a rating, a comment, or both. Its date may be unknown. A Restaurant’s rating is the mean of its rated Visits rounded to one decimal place.
